import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { signedUrl } from "@/lib/imagekit-private";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getSession())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const rx = await prisma.prescription.findUnique({ where: { id } });
  if (!rx?.cardUrl) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.redirect(signedUrl(rx.cardUrl, 300));
}