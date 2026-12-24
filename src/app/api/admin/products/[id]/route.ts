import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { productSchema } from "@/lib/validators/product";
import { deleteImages } from "@/lib/imagekit";
import { scalarData, variantRows, imageRows } from "../route";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params }: Ctx) {
  if (!(await getSession())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const parsed = productSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid data", issues: parsed.error.flatten() }, { status: 400 });
  const d = parsed.data;

  const existing = await prisma.product.findUnique({ where: { id }, include: { variants: { include: { images: true } }, images: true } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const brand = await prisma.brand.findUnique({ where: { name: d.brand } });
  if (!brand) return NextResponse.json({ error: "Unknown brand" }, { status: 400 });
  const materialSlugs = [...new Set(d.materials.materialSlugs)];
  const materials = materialSlugs.length
    ? await prisma.material.findMany({ where: { slug: { in: materialSlugs } }, select: { id: true, slug: true } })
    : [];
  if (materials.length !== materialSlugs.length) return NextResponse.json({ error: "One or more materials are invalid" }, { status: 400 });

  try {
    await prisma.product.update({
      where: { id },
      data: {
        ...scalarData(d), brandId: brand.id,
        variants: { deleteMany: {}, create: variantRows(d) },
        images: { deleteMany: {}, create: imageRows(d) },
        materials: { set: materials.map((m) => ({ id: m.id })) },
      },
    });
  } catch (e) {
    if ((e as { code?: string }).code === "P2002")
      return NextResponse.json({ error: "SKU already exists" }, { status: 409 });
    throw e;
  }

  // remove ImageKit files that are no longer referenced
  const keep = new Set([...d.variants.map((v) => v.imageFileId), ...d.images.map((i) => i.fileId)]);
  await deleteImages([...existing.variants.map((v) => v.imageFileId), ...existing.images.map((i) => i.fileId)].filter((f) => f && !keep.has(f)));

  return NextResponse.json({ ok: true });
}

export async function DELETE(_: Request, { params }: Ctx) {
  if (!(await getSession())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const p = await prisma.product.findUnique({ where: { id }, include: { variants: { include: { images: true } }, images: true } });
  if (!p) return NextResponse.json({ error: "Not found" }, { status: 404 });

  try {
    await prisma.product.delete({ where: { id } });
  } catch (e) {
    if ((e as { code?: string }).code === "P2003")
      return NextResponse.json({ error: "This product has orders. Unpublish it instead." }, { status: 409 });
    throw e;
  }
  await deleteImages([...p.variants.flatMap((v: any) => [v.imageFileId, ...((v.images ?? []) as any[]).map((i) => i.fileId)]), ...p.images.map((i) => i.fileId)]);
  return NextResponse.json({ ok: true });
}