"use client";
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import { CheckCircle2, Feather, Heart, ShieldCheck, Truck } from "lucide-react";
import { cn } from "@/lib/utils";
import { taka } from "@/lib/format";
import { img } from "@/lib/img";
import type { ProductDetail } from "@/lib/catalog";
import { SITE } from "@/lib/config";
import { addToBag, toggleTray, toggleWish } from "@/lib/store-actions";
import { useTray } from "@/stores/tray";
import { useUI } from "@/stores/ui";
import { useWishlist } from "@/stores/wishlist";

export function PdpMain({ p, children }: { p: ProductDetail; children: React.ReactNode }) {
  const [ci, setCi] = useState(0);
  const [gi, setGi] = useState(0);
  const set = useUI((s) => s.set);
  const liked = useWishlist((s) => s.items.some((i) => i.id === p.id));
  const inTray = useTray((s) => s.items.some((i) => i.id === p.id));

  const v = p.variants[ci] ?? p.variants[0];
  const gallery = Array.from(new Set([v?.imageUrl, ...p.images].filter(Boolean))) as string[];
  const main = gallery[Math.min(gi, gallery.length - 1)];
  const save = p.originalPrice && p.originalPrice > p.price ? p.originalPrice - p.price : 0;

  function tryOn() {
    toggleTray(p);
    if (useTray.getState().items.some((i) => i.id === p.id)) set({ trayOpen: true });
  }

  return (
    <div className="grid gap-12 lg:grid-cols-12">
      {/* Gallery */}
      <div className="space-y-4 lg:col-span-6">
        <div className="group relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-3xl border border-brand-border bg-brand-offwhite p-8">
          <span className="absolute left-4 top-4 z-10 rounded-full bg-brand-dark px-3 py-1 text-[10px] font-extrabold uppercase tracking-widest text-white">
            {p.inStock ? "In Stock" : "Sold Out"}
          </span>
          <button onClick={() => toggleWish(p)} aria-label="Favorite" className="absolute right-4 top-4 z-10 rounded-full bg-white/80 p-2.5 shadow-sm transition hover:bg-white">
            <Heart className={cn("size-5", liked && "fill-accent-pink text-accent-pink")} />
          </button>
          {main && <img src={img(main, 1200)} alt={p.title} className="size-full object-contain transition duration-500 group-hover:scale-105" />}
        </div>
        {gallery.length > 1 && (
          <div className="grid grid-cols-5 gap-3">
            {gallery.slice(0, 10).map((u, i) => (
              <button key={u} onClick={() => setGi(i)}
                className={cn("aspect-square overflow-hidden rounded-xl border-2 bg-brand-offwhite p-1 transition", i === gi ? "border-brand-dark" : "border-transparent hover:border-brand-border")}>
                <img src={img(u, 300)} alt="" className="size-full object-contain" />
              </button>
            ))}
          </div>
        )}
        <div className="grid grid-cols-3 gap-3 pt-4 text-center">
          {[
            [Feather, "Ultra Light", p.weight ? `Only ${p.weight}` : "Featherlight build"],
            [ShieldCheck, "1 Year Warranty", "Frame Damage Coverage"],
            [Truck, "Fast Shipping", "2-3 Days Nationwide"],
          ].map(([Icon, t, d]) => {
            const I = Icon as typeof Feather;
            return (
              <div key={t as string} className="rounded-2xl border border-brand-border bg-brand-offwhite p-3">
                <I className="mx-auto mb-1 size-5 text-accent-neon" />
                <p className="text-xs font-bold">{t as string}</p><p className="text-[10px] text-brand-muted">{d as string}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Buy box */}
      <div className="space-y-6 lg:col-span-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-accent-neon">{p.badges.includes("PREMIUM") ? "OPTIX° Premium Series" : p.brand}</span>
          <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">{p.title}</h1>
          <p className="mt-2 text-sm text-brand-muted">{p.description}</p>
        </div>

        <div className="flex flex-wrap items-baseline gap-3 rounded-2xl border border-brand-border bg-brand-offwhite p-4">
          <span className="text-3xl font-extrabold">{taka(p.price)}</span>
          {save > 0 && <><span className="text-sm text-brand-muted line-through">{taka(p.originalPrice!)}</span>
            <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">Save {taka(save)}</span></>}
          <span className="ml-auto text-xs font-medium text-brand-muted">Frame Only</span>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider">Color: <span className="font-extrabold">{v?.colorName}</span></p>
          <div className="flex items-center gap-3">
            {p.variants.map((c, i) => (
              <button key={i} onClick={() => { setCi(i); setGi(0); }} title={c.colorName} aria-label={c.colorName}
                className={cn("size-9 rounded-full border border-brand-border transition", i === ci && "ring-2 ring-brand-dark ring-offset-2")} style={{ background: c.hex }} />
            ))}
          </div>
        </div>

        <div className="space-y-3 border-b border-brand-border pb-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <button disabled={!p.inStock} onClick={() => { addToBag(p, ci); set({ cartOpen: true }); }}
              className="rounded-2xl bg-brand-dark py-4 text-sm font-bold text-white transition hover:bg-black disabled:opacity-50">
              {p.inStock ? `Buy Frame Now (${taka(p.price)})` : "Sold Out"}
            </button>
            <button disabled={!p.isHomeTryOn} onClick={tryOn}
              className="rounded-2xl bg-accent-neon py-4 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:opacity-50">
              {!p.isHomeTryOn ? "Try-On Unavailable" : inTray ? "In Try-On Tray ✓ Review" : `Home Try-On (Pay ${taka(SITE.tryOnFee)} Delivery Only)`}
            </button>
          </div>
          <p className="flex items-center justify-center gap-1.5 text-[11px] text-brand-muted">
            <CheckCircle2 className="size-3.5 text-emerald-500" /> Home Try-On allows you to try up to {SITE.tryOnMax} frames at home before buying.
          </p>
        </div>

        {children}
      </div>
    </div>
  );
}