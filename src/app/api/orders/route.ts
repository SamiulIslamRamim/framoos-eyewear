import { NextResponse } from "next/server";
import { orderSchema } from "@/lib/validators/order";
import { createOrder, OrderError } from "@/lib/orders";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`order:${ip}`, 5, 10 * 60_000))
    return NextResponse.json({ error: "Too many orders from this connection. Please try again later." }, { status: 429 });

  const parsed = orderSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid order" }, { status: 400 });

  try {
    const o = await createOrder(parsed.data);
    return NextResponse.json({ orderNo: o.orderNo }, { status: 201 });
  } catch (e) {
    if (e instanceof OrderError) return NextResponse.json({ error: e.message }, { status: 409 });
    throw e;
  }
}