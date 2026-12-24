"use client";
import { useMemo, useState } from "react";
import { SITE } from "@/lib/config";
import { taka } from "@/lib/format";

type Sub = { id: string; whatsapp: string; email: string | null; createdAt: string };
type Prod = { id: string; title: string; slug: string; price: number; brand: string };

function waNumber(v: string) {
  const digits = v.replace(/[^\d]/g, "");
  if (!digits) return "";
  if (digits.startsWith("880")) return digits;
  if (digits.startsWith("0")) return `880${digits.slice(1)}`;
  return digits;
}

export function NotifySubscribers({ total, subscribers, products, initialProductId }: { total: number; subscribers: Sub[]; products: Prod[]; initialProductId: string }) {
  const [productId, setProductId] = useState(initialProductId || products[0]?.id || "");
  const product = products.find((p) => p.id === productId) ?? products[0];

  const message = useMemo(() => {
    if (!product) return "";
    const url = `${typeof window !== "undefined" ? window.location.origin : ""}/product/${product.slug}`;
    return `New at FRAMOOS ✨\n${product.brand} ${product.title}\nPrice: ${taka(product.price)}\nSee it here: ${url}\nReply to order or ask for details.`;
  }, [product]);

  const links = subscribers
    .map((s) => {
      const n = waNumber(s.whatsapp);
      if (!n || n.startsWith("880email")) return null;
      return { id: s.id, to: s.whatsapp, href: `https://wa.me/${n}?text=${encodeURIComponent(message)}` };
    })
    .filter(Boolean) as { id: string; to: string; href: string }[];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-sm"><span className="text-2xl font-extrabold text-neon">{total}</span> subscribers</p>
        <a href="/api/admin/subscribers/export" className="rounded-lg border border-dark-border px-3 py-2 text-xs font-bold hover:bg-dark-hover">Export CSV</a>
      </div>

      <div className="space-y-4 rounded-xl border border-dark-border bg-dark-card p-5">
        <div>
          <h2 className="text-sm font-bold">Notify Subscribers (WhatsApp)</h2>
          <p className="mt-1 text-xs text-muted-foreground">No WhatsApp API auto-send is connected. This prepares ready messages so you can send them from FRAMOOS WhatsApp ({SITE.whatsapp}). Click each subscriber to open WhatsApp with the message prefilled.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1.5 text-xs font-bold">New frame / product
            <select value={product?.id ?? ""} onChange={(e) => setProductId(e.target.value)} className="w-full rounded-lg border border-dark-border bg-dark-surface px-3 py-2 text-sm">
              {products.map((p) => <option key={p.id} value={p.id}>{p.brand} — {p.title}</option>)}
            </select>
          </label>
          <div className="space-y-1.5 text-xs font-bold">Ready message
            <textarea readOnly value={message} rows={4} className="w-full rounded-lg border border-dark-border bg-black px-3 py-2 font-mono text-xs text-neon" />
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-dark-border bg-dark-card">
        <table className="w-full text-sm">
          <thead className="border-b border-dark-border font-mono text-[10px] tracking-widest text-muted-foreground">
            <tr><th className="px-4 py-3 text-left font-medium">WHATSAPP / CONTACT</th><th className="px-4 py-3 text-left font-medium">DATE</th><th className="px-4 py-3 text-right font-medium">ACTION</th></tr>
          </thead>
          <tbody>
            {subscribers.map((s) => {
              const n = waNumber(s.whatsapp);
              const href = n && !n.startsWith("880email") ? `https://wa.me/${n}?text=${encodeURIComponent(message)}` : null;
              return (
                <tr key={s.id} className="border-b border-dark-border/60 last:border-0">
                  <td className="px-4 py-3">{s.whatsapp}{s.email && !s.whatsapp.startsWith("email:") ? <span className="ml-2 text-xs text-muted-foreground">{s.email}</span> : null}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{new Date(s.createdAt).toLocaleDateString("en-GB")}</td>
                  <td className="px-4 py-3 text-right">
                    {href ? <a href={href} target="_blank" rel="noreferrer" className="rounded-lg bg-neon px-3 py-1.5 text-[11px] font-bold text-black">Open WhatsApp</a> : <span className="text-xs text-muted-foreground">No WhatsApp</span>}
                  </td>
                </tr>
              );
            })}
            {!subscribers.length && <tr><td colSpan={3} className="px-4 py-10 text-center text-muted-foreground">No subscribers yet.</td></tr>}
          </tbody>
        </table>
      </div>
      {total > 500 && <p className="text-xs text-muted-foreground">Showing the latest 500.</p>}
    </div>
  );
}
