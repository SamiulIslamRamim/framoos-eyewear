import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { NEXT, STATUSES, type Status } from "@/lib/order-status";

const body = z.object({ status: z.enum(STATUSES) });
class Conflict extends Error {}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getSession())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const p = body.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  const to = p.data.status as Status;

  try {
    await prisma.$transaction(async (tx) => {
      const o = await tx.order.findUnique({ where: { id }, include: { items: true } });
      if (!o) throw new Conflict("Order not found");
      if (!NEXT[o.status as Status].includes(to)) throw new Conflict(`Cannot move from ${o.status} to ${to}`);

      // guard against double-clicks / two admins: only the first write wins
      const r = await tx.order.updateMany({ where: { id, status: o.status }, data: { status: to } });
      if (r.count !== 1) throw new Conflict("Order was just updated by someone else. Refresh and try again.");

      if (to === "CANCELLED") {
        for (const i of o.items)
          await tx.product.update({ where: { id: i.productId }, data: { stockQty: { increment: i.qty } } });
      }
    });
  } catch (e) {
    if (e instanceof Conflict) return NextResponse.json({ error: e.message }, { status: 409 });
    throw e;
  }
  return NextResponse.json({ ok: true });
}