import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  if (!(await getSession())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = (await req.json().catch(() => null)) as { active?: boolean; name?: string } | null;
  const data: { active?: boolean; name?: string } = {};
  if (typeof body?.active === "boolean") data.active = body.active;
  if (typeof body?.name === "string" && body.name.trim()) data.name = body.name.trim();
  if (!Object.keys(data).length) return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
  const material = await prisma.material.update({ where: { id }, data }).catch(() => null);
  if (!material) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(material);
}
