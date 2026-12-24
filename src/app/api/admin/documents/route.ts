import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function GET() {
  if (!(await getSession())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const docs = await prisma.document.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json(docs);
}

export async function POST(req: Request) {
  if (!(await getSession())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => null) as { label?: string; note?: string; imageUrl?: string; imageFileId?: string | null } | null;
  const label = String(body?.label ?? "").trim();
  const note = String(body?.note ?? "").trim();
  const imageUrl = String(body?.imageUrl ?? "").trim();
  const imageFileId = body?.imageFileId ? String(body.imageFileId) : null;
  if (!label) return NextResponse.json({ error: "Label is required" }, { status: 400 });
  if (!imageUrl) return NextResponse.json({ error: "Image is required" }, { status: 400 });

  const doc = await prisma.document.create({ data: { label, note, imageUrl, imageFileId } });
  return NextResponse.json(doc, { status: 201 });
}
