import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { fmtDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { HandledToggle } from "@/components/admin/handle-toggle";

export default async function PrescriptionsPage({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const showAll = (await searchParams).show === "all";
  const rows = await prisma.prescription.findMany({ where: showAll ? {} : { handled: false }, orderBy: { createdAt: "desc" }, take: 100 });
  const tab = (active: boolean) => cn("rounded-full border px-3 py-1.5", active ? "border-neon bg-neon text-black" : "border-dark-border hover:bg-dark-hover");
  const eye = (s?: string | null, c?: string | null, a?: string | null) => (s || c || a ? `SPH ${s ?? "—"} · CYL ${c ?? "—"} · AXIS ${a ?? "—"}` : null);

  return (
    <div className="space-y-4">
      <div className="flex gap-2 font-mono text-xs font-bold">
        <Link href="/admin/prescriptions" className={tab(!showAll)}>OPEN</Link>
        <Link href="/admin/prescriptions?show=all" className={tab(showAll)}>ALL</Link>
      </div>
      {!rows.length && <p className="rounded-xl border border-dashed border-dark-border py-16 text-center text-sm text-muted-foreground">Nothing here.</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {rows.map((r) => (
          <div key={r.id} className={cn("space-y-3 rounded-xl border bg-dark-card p-5", r.handled ? "border-dark-border opacity-70" : "border-neon/40")}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-bold">{r.productTitle || "General inquiry"}</p>
                <p className="text-xs text-muted-foreground">{fmtDate(r.createdAt)}</p>
              </div>
              <HandledToggle url={`/api/admin/prescriptions/${r.id}`} handled={r.handled} />
            </div>
            <div className="space-y-1 text-sm">
              <p><a href={`https://wa.me/88${r.whatsapp.replace(/\D/g, "").replace(/^88/, "")}`} target="_blank" rel="noreferrer" className="font-mono text-neon hover:underline">{r.whatsapp} ↗</a></p>
              <p><a href={`mailto:${r.email}`} className="text-neon hover:underline">{r.email}</a></p>
            </div>
            {r.cardUrl ? (
              <a href={`/api/admin/prescriptions/${r.id}/file`} target="_blank" rel="noreferrer"
                className="inline-block rounded-lg border border-dark-border px-4 py-2 text-xs font-bold hover:bg-dark-hover">View prescription card ↗</a>
            ) : (
              <div className="space-y-1 rounded-lg bg-dark-surface p-3 font-mono text-xs">
                {eye(r.rightSph, r.rightCyl, r.rightAxis) && <p>OD (R): {eye(r.rightSph, r.rightCyl, r.rightAxis)}</p>}
                {eye(r.leftSph, r.leftCyl, r.leftAxis) && <p>OS (L): {eye(r.leftSph, r.leftCyl, r.leftAxis)}</p>}
                {r.pd && <p>PD: {r.pd} mm</p>}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}