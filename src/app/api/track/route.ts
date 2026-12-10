import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { normalizeBdPhone } from "@/lib/phone";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({ orderNo: z.string().trim().toUpperCase().max(20), phone: z.string().trim().max(20) });
const NOT_FOUND = { error: "No order found for these details." };

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`track:${ip}`, 10, 10 * 60_000))
    return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });

  const p = schema.safeParse(await req.json().catch(() => null));
  const phone = p.success ? normalizeBdPhone(p.data.phone) : null;
  if (!p.success || !phone) return NextResponse.json(NOT_FOUND, { status: 404 });

  const o = await prisma.order.findUnique({ where: { orderNo: p.data.orderNo }, include: { items: true } });
  if (!o || o.phone !== phone) return NextResponse.json(NOT_FOUND, { status: 404 });

  return NextResponse.json({
    orderNo: o.orderNo, status: o.status, createdAt: o.createdAt, zone: o.zone,
    subtotal: o.subtotal, deliveryFee: o.deliveryFee, total: o.total,
    items: o.items.map((i) => ({ title: i.titleSnap, colorName: i.colorName, qty: i.qty, price: i.priceSnap })),
  });
}