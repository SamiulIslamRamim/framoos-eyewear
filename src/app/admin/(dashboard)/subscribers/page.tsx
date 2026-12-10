import { prisma } from "@/lib/prisma";
import { fmtDate } from "@/lib/format";

export default async function SubscribersPage() {
  const [total, rows] = await Promise.all([
    prisma.subscriber.count(),
    prisma.subscriber.findMany({ orderBy: { createdAt: "desc" }, take: 200 }),
  ]);
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="font-mono text-sm"><span className="text-2xl font-extrabold text-neon">{total}</span> subscribers</p>
        <a href="/api/admin/subscribers/export" className="rounded-lg border border-dark-border px-3 py-2 text-xs font-bold hover:bg-dark-hover">Export CSV</a>
      </div>
      <div className="overflow-hidden rounded-xl border border-dark-border bg-dark-card">
        <table className="w-full text-sm">
          <tbody>
            {rows.map((s) => (
              <tr key={s.id} className="border-b border-dark-border/60 last:border-0">
                <td className="px-4 py-3">{s.email}</td>
                <td className="px-4 py-3 text-right text-xs text-muted-foreground">{fmtDate(s.createdAt)}</td>
              </tr>
            ))}
            {!rows.length && <tr><td className="px-4 py-10 text-center text-muted-foreground">No subscribers yet.</td></tr>}
          </tbody>
        </table>
      </div>
      {total > 200 && <p className="text-xs text-muted-foreground">Showing the latest 200. Export the CSV for the full list.</p>}
    </div>
  );
}