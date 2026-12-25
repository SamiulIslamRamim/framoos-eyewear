import Link from "next/link";
import { Mail, MessageCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { fmtDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { normalizeBdPhone } from "@/lib/phone";
import { HandledToggle } from "@/components/admin/handle-toggle";

function waHref(raw: string) {
  const n = normalizeBdPhone(raw);
  const digits = n ? `88${n}` : raw.replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}` : null;
}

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
        {rows.map((m) => {
          const wa = m.whatsapp?.trim() ? waHref(m.whatsapp) : null;
          const email = m.email?.trim() || null;
          return (
            <div key={m.id} className={cn("rounded-xl border bg-dark-card p-5", m.handled ? "border-dark-border opacity-70" : "border-neon/40")}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <p className="font-bold">{m.name} <span className="font-normal text-muted-foreground">· {fmtDate(m.createdAt)}</span></p>
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                    {m.whatsapp?.trim() && <span className="inline-flex items-center gap-1.5"><MessageCircle className="size-3.5" />{m.whatsapp}</span>}
                    {email && <span className="inline-flex items-center gap-1.5"><Mail className="size-3.5" />{email}</span>}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {wa && (
                    <a href={wa} target="_blank" rel="noreferrer noopener"
                      className="inline-flex items-center gap-2 rounded-full border border-neon/40 bg-neon/10 px-3 py-1.5 font-mono text-[11px] font-bold text-neon transition hover:bg-neon/20">
                      <MessageCircle className="size-3.5" /> Contact on WhatsApp
                    </a>
                  )}
                  {email && (
                    <a href={`mailto:${email}?subject=${encodeURIComponent("Re: your message to FRAMOOS")}`}
                      className="inline-flex items-center gap-2 rounded-full border border-dark-border px-3 py-1.5 font-mono text-[11px] font-bold text-foreground transition hover:bg-dark-hover">
                      <Mail className="size-3.5" /> Contact by Email
                    </a>
                  )}
                  <HandledToggle url={`/api/admin/messages/${m.id}`} handled={m.handled} />
                </div>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm">{m.message}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
