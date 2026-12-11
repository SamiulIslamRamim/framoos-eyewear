import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { productToInput, toPayload } from "@/lib/product-mappers";

export async function GET() {
  if (!(await getSession())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const rows = await prisma.product.findMany({ include: { brand: true, materials: true, variants: true, images: true }, orderBy: { createdAt: "desc" } });
  const body = JSON.stringify(rows.map((p) => toPayload(productToInput(p), p.id)), null, 2);
  return new NextResponse(body, {
    headers: { "Content-Type": "application/json", "Content-Disposition": 'attachment; filename="FRAMOOS-catalog.json"' },
  });
}