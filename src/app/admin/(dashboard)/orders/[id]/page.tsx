import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { fmtDate, taka } from "@/lib/format";
import { StatusBadge } from "@/components/admin/status-badge";
import { OrderActions } from "./order-actions";

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  if (!o) notFound();

  return (
    <div className="space-y-6">
      <Link href="/admin/orders" className="font-mono text-xs text-muted-foreground hover:text-neon">← All orders</Link>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="font-mono text-2xl font-extrabold">{o.orderNo}</h1><StatusBadge status={o.status} />
        </div>
        <OrderActions id={o.id} status={o.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="space-y-3 rounded-xl border border-dark-border bg-dark-card p-5 text-sm lg:col-span-1">
          <h2 className="font-mono text-[10px] tracking-widest text-muted-foreground">CUSTOMER</h2>
          <p className="text-base font-bold">{o.name}</p>
          <p><a href={`tel:${o.phone}`} className="font-mono text-neon hover:underline">{o.phone}</a>{" · "}
            <a href={`https://wa.me/88${o.phone}`} target="_blank" rel="noreferrer" className="text-xs font-bold text-neon hover:underline">WhatsApp ↗</a></p>
          {o.email && <p><a href={`mailto:${o.email}`} className="text-neon hover:underline">{o.email}</a></p>}
          <div className="border-t border-dark-border pt-3">
            <p className="font-mono text-[10px] tracking-widest text-muted-foreground">DELIVERY · {o.zone === "DHAKA" ? "INSIDE DHAKA" : "OUTSIDE DHAKA"}</p>
            <p className="mt-1 whitespace-pre-wrap">{o.address}</p><p className="text-muted-foreground">{o.area}</p>
          </div>
          {o.note && <div className="border-t border-dark-border pt-3"><p className="font-mono text-[10px] tracking-widest text-muted-foreground">NOTE</p><p className="mt-1">{o.note}</p></div>}
          <p className="border-t border-dark-border pt-3 text-xs text-muted-foreground">Placed {fmtDate(o.createdAt)}</p>
        </section>

        <section className="rounded-xl border border-dark-border bg-dark-card p-5 lg:col-span-2">
          <h2 className="mb-3 font-mono text-[10px] tracking-widest text-muted-foreground">ITEMS</h2>
          <table className="w-full text-sm">
            <tbody>
              {o.items.map((i) => (
                <tr key={i.id} className="border-b border-dark-border/60">
                  <td className="py-3"><div className="font-semibold">{i.titleSnap}</div><div className="text-xs text-muted-foreground">{i.colorName}</div></td>
                  <td className="py-3 font-mono text-muted-foreground">{taka(i.priceSnap)} × {i.qty}</td>
                  <td className="py-3 text-right font-mono font-bold">{taka(i.priceSnap * i.qty)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-4 space-y-1 text-right font-mono text-sm">
            <p className="text-muted-foreground">Subtotal {taka(o.subtotal)}</p>
            <p className="text-muted-foreground">Delivery {o.deliveryFee ? taka(o.deliveryFee) : "FREE"}</p>
            <p className="text-lg font-extrabold text-neon">Collect on delivery: {taka(o.total)}</p>
          </div>
        </section>
      </div>
    </div>
  );
}