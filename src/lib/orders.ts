import { prisma } from "./prisma";
import { deliveryFee } from "./pricing";
import { normalizeBdPhone } from "./phone";
import { newOrderNo } from "./order-no";
import type { OrderInput } from "./validators/order";

export class OrderError extends Error {}

export async function createOrder(d: OrderInput) {
  const ids = [...new Set(d.items.map((i) => i.productId))];
  const products = await prisma.product.findMany({ where: { id: { in: ids }, isPublished: true }, include: { variants: true } });
  const byId = new Map(products.map((p) => [p.id, p]));

  // quantity needed per product (a product may appear in several colors)
  const need = new Map<string, number>();
  const lines = d.items.map((i) => {
    const p = byId.get(i.productId);
    if (!p) throw new OrderError("An item in your bag is no longer available. Please review your bag.");
    const v = p.variants.find((x) => x.colorName === i.colorName);
    if (!v) throw new OrderError(`${p.title}: the selected color is no longer available.`);
    if (v.inStock === false) throw new OrderError(`${p.title}: ${v.colorName} is currently unavailable.`);
    need.set(p.id, (need.get(p.id) ?? 0) + i.qty);
    return { p, v, qty: i.qty, prescription: i.prescription };
  });

  for (const [id, q] of need) {
    const p = byId.get(id)!;
    if (!p.inStock || p.stockQty < 1) throw new OrderError(`${p.title} is sold out.`);
    if (p.stockQty < q) throw new OrderError(`${p.title}: only ${p.stockQty} left in stock.`);
  }

  const subtotal = lines.reduce((s, l) => s + l.p.price * l.qty, 0);
  const hasFreeDelivery = lines.some((l) => (l.p as { freeDelivery?: boolean }).freeDelivery);
  const fee = hasFreeDelivery ? 0 : deliveryFee(d.zone, subtotal);

  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      return await prisma.$transaction(async (tx) => {
        for (const [id, q] of need) {
          // atomic: only succeeds if enough stock is still there
          const r = await tx.product.updateMany({
            where: { id, inStock: true, stockQty: { gte: q } },
            data: { stockQty: { decrement: q } },
          });
          if (r.count !== 1) throw new OrderError(`${byId.get(id)!.title} just sold out. Please review your bag.`);
        }
        const order = await tx.order.create({
          data: {
            orderNo: newOrderNo(),
            name: d.name, phone: normalizeBdPhone(d.phone)!, email: d.email || null,
            whatsapp: d.whatsapp?.trim() || normalizeBdPhone(d.phone) || null,
            zone: d.zone, address: d.address, area: d.area, note: d.note ?? "",
            subtotal, deliveryFee: fee, total: subtotal + fee,
            items: {
              create: lines.map((l) => ({
                productId: l.p.id, titleSnap: l.p.title, colorName: l.v.colorName,
                priceSnap: l.p.price, qty: l.qty,
              })),
            },
          },
          include: { items: true },
        });

        // Attach prescriptions per item (supports different prescriptions per frame)
        for (let idx = 0; idx < lines.length; idx++) {
          const line = lines[idx];
          const item = order.items[idx];
          const rx = line.prescription;
          if (!rx || !item) continue;
          if (rx.mode === "upload" && rx.prescriptionId) {
            await tx.prescription.updateMany({
              where: { id: rx.prescriptionId, orderItemId: null },
              data: { orderItemId: item.id, productId: line.p.id, productTitle: line.p.title, whatsapp: rx.whatsapp || normalizeBdPhone(d.phone) || "" },
            });
          } else if (rx.mode === "manual") {
            const hasAny = [rx.rightSph, rx.rightCyl, rx.rightAxis, rx.leftSph, rx.leftCyl, rx.leftAxis, rx.pd].some((v) => (v ?? "").trim());
            if (!hasAny) continue;
            await tx.prescription.create({
              data: {
                orderItemId: item.id,
                productId: line.p.id,
                productTitle: line.p.title,
                whatsapp: rx.whatsapp || normalizeBdPhone(d.phone) || d.phone,
                email: d.email || null,
                rightSph: rx.rightSph?.trim() || null,
                rightCyl: rx.rightCyl?.trim() || null,
                rightAxis: rx.rightAxis?.trim() || null,
                leftSph: rx.leftSph?.trim() || null,
                leftCyl: rx.leftCyl?.trim() || null,
                leftAxis: rx.leftAxis?.trim() || null,
                pd: rx.pd?.trim() || null,
              },
            });
          }
        }

        return { orderNo: order.orderNo, total: order.total };
      });
    } catch (e) {
      if ((e as { code?: string }).code === "P2002") continue; // order-number collision: retry
      throw e;
    }
  }
  throw new Error("Could not generate an order number");
}