import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { productSchema } from "@/lib/validators/product";
import { frameFit, templeStamp } from "@/lib/fit";
import { slugify } from "@/lib/format";
import type { ProductInput } from "@/lib/validators/product";

export function scalarData(d: ProductInput) {
  const m = d.measurements, f = d.flags, x = d.materials;
  return {
    title: d.title, sku: d.sku, price: d.price, originalPrice: d.originalPrice,
    description: d.description, stockQty: d.stockQty,
    ...f,
    ...m,
    fit: frameFit(m.frameWidth), stamp: templeStamp(m.lensWidth, m.bridge, m.temple),
    frameMaterial: x.frameMaterial, materialNote: x.note, lensCoating: x.lensCoating,
    hinge: x.hinge, weight: x.weight, gender: x.gender, faceMatch: x.faceMatch,
  };
}
export const variantRows = (d: ProductInput) =>
  d.variants.map((v, position) => ({ colorName: v.colorName, hex: v.hex, imageUrl: v.imageUrl, imageFileId: v.imageFileId, position }));
export const imageRows = (d: ProductInput) =>
  d.images.map((i, position) => ({ url: i.url, fileId: i.fileId, position }));

async function uniqueSlug(title: string) {
  const base = slugify(title) || "frame";
  let slug = base, n = 1;
  while (await prisma.product.findUnique({ where: { slug } })) slug = `${base}-${++n}`;
  return slug;
}

export async function POST(req: Request) {
  if (!(await getSession())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = productSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid data", issues: parsed.error.flatten() }, { status: 400 });
  const d = parsed.data;

  const brand = await prisma.brand.findUnique({ where: { name: d.brand } });
  if (!brand) return NextResponse.json({ error: "Unknown brand" }, { status: 400 });

  try {
    const p = await prisma.product.create({
      data: {
        ...scalarData(d), slug: await uniqueSlug(d.title), brandId: brand.id,
        variants: { create: variantRows(d) }, images: { create: imageRows(d) },
      },
    });
    return NextResponse.json({ id: p.id }, { status: 201 });
  } catch (e) {
    if ((e as { code?: string }).code === "P2002")
      return NextResponse.json({ error: "SKU already exists" }, { status: 409 });
    throw e;
  }
}