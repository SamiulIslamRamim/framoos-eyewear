import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { csvResponse, toCsv } from "@/lib/csv";
import { STATUSES } from "@/lib/order-status";

export async function GET(req: Request) {
  if (!(await getSession())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const s = new URL(req.url).searchParams.get("status");
  const status = STATUSES.find((x) => x === s);
  const rows = await prisma.order.findMany({ where: status ? { status } : {}, include: { items: true }, orderBy: { createdAt: "desc" } });
  const csv = toCsv([
    ["Order No", "Date", "Status", "Name", "Phone", "Email", "Zone", "Address", "Area", "Note", "Items", "Subtotal", "Delivery", "COD Total"],
    ...rows.map((o) => [
      o.orderNo, o.createdAt.toISOString(), o.status, o.name, o.phone, o.email, o.zone, o.address, o.area, o.note,
      o.items.map((i) => `${i.titleSnap} (${i.colorName}) x${i.qty}`).join("; "), o.subtotal, o.deliveryFee, o.total,
    ]),
  ]);
  return csvResponse("FRAMOOS-orders.csv", csv);
}