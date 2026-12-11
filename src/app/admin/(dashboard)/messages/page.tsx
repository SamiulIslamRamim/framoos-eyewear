import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { fmtDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { HandledToggle } from "@/components/admin/handle-toggle";

export default async function MessagesPage({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const showAll = (await searchParams).show === "all";
  const rows = await prisma.contactMessage.findMany({ where: showAll ? {} : { handled: false }, orderBy: { createdAt: "desc" }, take: 100 });
  const tab = (active: boolean) => cn("rounded-full border px-3 py-1.5", active ? "border-neon bg-neon text-black" : "border-dark-border hover:bg-dark-hover");

  return (
    <div className="space-y-4">
      <div className="flex gap-2 font-mono text-xs font-bold">
        <Link href="/admin/messages" className={tab(!showAll)}>OPEN</Link>
        <Link href="/admin/messages?show=all" className={tab(showAll)}>ALL</Link>
      </div>
      {!rows.length && <p className="rounded-xl border border-dashed border-dark-border py-16 text-center text-sm text-muted-foreground">No messages.</p>}
      <div className="space-y-3">
        {rows.map((m) => (
          <div key={m.id} className={cn("rounded-xl border bg-dark-card p-5", m.handled ? "border-dark-border opacity-70" : "border-neon/40")}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-bold">{m.name} <span className="font-normal text-muted-foreground">· {fmtDate(m.createdAt)}</span></p>
                <a href={`mailto:${m.email}?subject=Re: your message to FRAMOOS°`} className="text-sm text-neon hover:underline">{m.email}</a>
              </div>
              <HandledToggle url={`/api/admin/messages/${m.id}`} handled={m.handled} />
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm">{m.message}</p>
          </div>
        ))}
      </div>
    </div>
  );
}