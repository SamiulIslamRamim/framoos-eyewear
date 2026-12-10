"use client";
import { useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { taka } from "@/lib/format";

type Result = {
  orderNo: string; status: string; createdAt: string; subtotal: number; deliveryFee: number; total: number;
  items: { title: string; colorName: string; qty: number; price: number }[];
};
const STEPS = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED"] as const;
const LABEL: Record<string, string> = { PENDING: "Order Placed", CONFIRMED: "Confirmed", SHIPPED: "Out for Delivery", DELIVERED: "Delivered", CANCELLED: "Cancelled" };
const input = "w-full rounded-2xl border border-brand-border bg-white px-4 py-3 text-sm outline-none focus:border-brand-dark";

export function TrackForm({ initialNo }: { initialNo: string }) {
  const [res, setRes] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setLoading(true); setRes(null);
    const r = await fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
    setLoading(false);
    const j = await r.json().catch(() => null);
    if (!r.ok) return toast.error(j?.error ?? "Something went wrong");
    setRes(j);
  }

  const idx = res ? STEPS.indexOf(res.status as (typeof STEPS)[number]) : -1;

  return (
    <div className="space-y-8">
      <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <input name="orderNo" required defaultValue={initialNo} placeholder="OPX-XXXXXX" className={cn(input, "font-mono uppercase")} />
        <input name="phone" required type="tel" placeholder="01XXXXXXXXX" className={input} />
        <button disabled={loading} className="rounded-full bg-brand-dark px-8 py-3 font-mono text-xs font-bold uppercase text-white hover:bg-black disabled:opacity-60">
          {loading ? "…" : "Track"}
        </button>
      </form>

      {res && (
        <div className="space-y-6 rounded-3xl border border-brand-border bg-brand-offwhite p-6">
          <div className="flex items-center justify-between font-mono text-xs">
            <span className="text-lg font-extrabold">{res.orderNo}</span>
            <span className="text-brand-muted">{new Date(res.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>
          </div>
          {res.status === "CANCELLED" ? (
            <p className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-700">This order was cancelled.</p>
          ) : (
            <ol className="grid grid-cols-4 gap-2 text-center font-mono text-[10px] font-bold uppercase">
              {STEPS.map((s, i) => (
                <li key={s} className="space-y-2">
                  <div className={cn("h-1.5 rounded-full", i <= idx ? "bg-accent-lime" : "bg-gray-200")} />
                  <span className={i <= idx ? "text-brand-dark" : "text-brand-muted"}>{LABEL[s]}</span>
                </li>
              ))}
            </ol>
          )}
          <div className="space-y-2 border-t border-brand-border pt-4 text-sm">
            {res.items.map((i, n) => (
              <div key={n} className="flex justify-between"><span>{i.title} <span className="text-brand-muted">· {i.colorName} × {i.qty}</span></span><span className="font-mono">{taka(i.price * i.qty)}</span></div>
            ))}
            <div className="flex justify-between border-t border-brand-border pt-2 font-mono text-xs text-brand-muted"><span>Delivery</span><span>{res.deliveryFee ? taka(res.deliveryFee) : "FREE"}</span></div>
            <div className="flex justify-between font-mono font-extrabold"><span>Total (Cash on Delivery)</span><span>{taka(res.total)}</span></div>
          </div>
        </div>
      )}
    </div>
  );
}