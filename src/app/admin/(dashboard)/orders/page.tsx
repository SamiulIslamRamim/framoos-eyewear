import Link from "next/link";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { STATUSES } from "@/lib/order-status";
import { fmtDate, taka } from "@/lib/format";
import { cn } from "@/lib/utils";
import { StatusBadge } from "@/components/admin/status-badge";

const PAGE = 20;

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; page?: string }> }) {
  const sp = await searchParams;
  const status = STATUSES.find((s) => s === sp.status);
  const q = (sp.q ?? "").trim().slice(0, 40);
  const page = Math.max(1, Number(sp.page) || 1);

  const or: Prisma.OrderWhereInput[] = [
    { orderNo: { contains: q.toUpperCase() } },
    { name: { contains: q, mode: "insensitive" } },
  ];
  const digits = q.replace(/\D/g, "");
  if (digits) or.push({ phone: { contains: digits } });
  const where: Prisma.OrderWhereInput = { ...(status && { status }), ...(q && { OR: or }) };

  const [rows, total, counts] = await Promise.all([
    prisma.order.findMany({ where, include: { items: { select: { qty: true } } }, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE, take: PAGE }),
    prisma.order.count({ where }),
    prisma.order.groupBy({ by: ["status"], _count: true }),
  ]);
  const count = Object.fromEntries(counts.map((c) => [c.status, c._count]));
  const all = counts.reduce((n, c) => n + c._count, 0);
  const pages = Math.max(1, Math.ceil(total / PAGE));
  const href = (p: Record<string, string | number | undefined>) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries({ status, q: q || undefined, ...p })) if (v) u.set(k, String(v));
    return `/admin/orders?${u}`;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2 font-mono text-xs font-bold">
          {[undefined, ...STATUSES].map((s) => (
            <Link key={s ?? "all"} href={href({ status: s, page: undefined }).replace(/status=[^&]*&?/, s ? `status=${s}&` : "")}
              className={cn("rounded-full border px-3 py-1.5", s === status ? "border-neon bg-neon text-black" : "border-dark-border hover:bg-dark-hover")}>
              {s ?? "ALL"} <span className="opacity-60">{s ? count[s] ?? 0 : all}</span>
            </Link>
          ))}
        </div>
        <a href={`/api/admin/orders/export${status ? `?status=${status}` : ""}`} className="rounded-lg border border-dark-border px-3 py-2 text-xs font-bold hover:bg-dark-hover">Export CSV</a>
      </div>

      <form action="/admin/orders" className="flex max-w-sm gap-2">
        {status && <input type="hidden" name="status" value={status} />}
        <input name="q" defaultValue={q} placeholder="Order no, name or phone…" className="w-full rounded-lg border border-dark-border bg-dark-surface px-3 py-2 text-sm outline-none focus:border-neon" />
      </form>

      <div className="overflow-x-auto rounded-xl border border-dark-border bg-dark-card">
        <table className="w-full text-sm">
          <thead className="border-b border-dark-border font-mono text-[10px] tracking-widest text-muted-foreground">
            <tr>{["ORDER", "DATE", "CUSTOMER", "ITEMS", "TOTAL", "STATUS"].map((h) => <th key={h} className="px-4 py-3 text-left font-medium">{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((o) => (
              <tr key={o.id} className="border-b border-dark-border/60 last:border-0 hover:bg-dark-hover">
                <td className="px-4 py-3 font-mono font-bold"><Link href={`/admin/orders/${o.id}`} className="text-neon hover:underline">{o.orderNo}</Link></td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{fmtDate(o.createdAt)}</td>
                <td className="px-4 py-3"><div className="font-semibold">{o.name}</div><div className="font-mono text-xs text-muted-foreground">{o.phone}</div></td>
                <td className="px-4 py-3 font-mono">{o.items.reduce((n, i) => n + i.qty, 0)}</td>
                <td className="px-4 py-3 font-mono">{taka(o.total)}</td>
                <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">No orders found.</td></tr>}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <div className="flex items-center justify-center gap-4 font-mono text-xs font-bold">
          {page > 1 && <Link href={href({ page: page - 1 })} className="rounded-lg border border-dark-border px-4 py-2 hover:bg-dark-hover">← Prev</Link>}
          <span className="text-muted-foreground">Page {page} of {pages}</span>
          {page < pages && <Link href={href({ page: page + 1 })} className="rounded-lg border border-dark-border px-4 py-2 hover:bg-dark-hover">Next →</Link>}
        </div>
      )}
    </div>
  );
}