"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useState } from "react";
import { Eye, Glasses, Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { taka } from "@/lib/format";
import { img } from "@/lib/img";
import type { ProductCardData } from "@/lib/catalog";
import { addToBag, toggleTray, toggleWish } from "@/lib/store-actions";
import { useUI } from "@/stores/ui";
import { useWishlist } from "@/stores/wishlist";
import { useTray } from "@/stores/tray";

export function ProductCard({ p }: { p: ProductCardData }) {
  const [vi, setVi] = useState(0);
  const set = useUI((s) => s.set);
  const liked = useWishlist((s) => s.items.some((i) => i.id === p.id));
  const inTray = useTray((s) => s.items.some((i) => i.id === p.id));
  const v = p.variants[vi] ?? p.variants[0];
  const low = p.inStock && p.stockQty <= 5;

  return (
    <div className="card-optix group relative flex flex-col justify-between rounded-3xl border border-brand-border bg-brand-offwhite p-6">
      <div>
        <div className="mb-3 flex items-center justify-between font-mono text-[11px] text-brand-muted">
          <span className="font-bold uppercase tracking-wider text-brand-dark">{p.brand}</span>
          {!p.inStock ? <span className="rounded-md border border-gray-300 bg-gray-100 px-2 py-0.5 text-[10px] font-semibold">Sold out</span>
            : low && <span className="flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-600">
                <span className="size-1.5 animate-ping rounded-full bg-red-500" /> Only {p.stockQty} left</span>}
        </div>
        <div className="relative flex h-48 items-center justify-center overflow-hidden rounded-2xl border border-brand-border bg-white p-4">
          <Link href={`/product/${p.slug}`} className="contents">
            {v?.imageUrl && <img src={img(v.imageUrl, 600)} alt={p.title} loading="lazy"
              className={cn("max-h-full object-contain transition-transform duration-300 group-hover:scale-105", !p.inStock && "opacity-50")} />}
          </Link>
          <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1 font-mono text-[9px] font-bold uppercase">
            {p.badges.map((b) => <span key={b} className="rounded-md bg-brand-dark/90 px-2 py-0.5 text-white backdrop-blur">{b}</span>)}
          </div>
          <button onClick={() => toggleWish(p)} aria-label="Favorite"
            className="absolute right-3 top-3 rounded-full border border-brand-border bg-white/90 p-2 backdrop-blur transition hover:scale-110">
            <Heart className={cn("size-4", liked && "fill-accent-pink text-accent-pink")} />
          </button>
        </div>
        <div className="mt-4 space-y-1">
          <Link href={`/product/${p.slug}`}><h3 className="text-base font-extrabold">{p.title}</h3></Link>
          <p className="font-mono text-xs text-brand-muted">{p.stamp} mm{p.lensCoating ? ` | ${p.lensCoating}` : ""}</p>
        </div>
      </div>
      <div className="mt-6 flex items-center justify-between border-t border-brand-border pt-4">
        <div className="flex gap-1.5">
          {p.variants.map((c, i) => (
            <button key={i} onClick={() => setVi(i)} title={c.colorName} aria-label={c.colorName}
              className={cn("size-3.5 rounded-full border border-brand-border transition hover:scale-125", i === vi && "ring-2 ring-brand-dark ring-offset-1")}
              style={{ background: c.hex }} />
          ))}
        </div>
        <div className="flex items-center gap-2 font-mono">
          <span className="text-sm font-extrabold">{taka(p.price)}</span>
          {p.isHomeTryOn && (
            <button onClick={() => toggleTray(p)} title="Home Try-On" aria-label="Toggle Home Try-On"
              className={cn("rounded-full border p-2 transition", inTray ? "border-accent-blue bg-accent-blue text-white" : "border-brand-border bg-white text-brand-muted hover:border-brand-dark hover:text-brand-dark")}>
              <Glasses className="size-4" />
            </button>
          )}
          <button onClick={() => set({ quickView: p })} aria-label="Quick view"
            className="rounded-full border border-brand-border bg-white p-2 text-brand-muted transition hover:border-brand-dark hover:text-brand-dark"><Eye className="size-4" /></button>
          <button onClick={() => addToBag(p, vi)} disabled={!p.inStock}
            className="rounded-full bg-brand-dark px-4 py-2 text-xs font-bold uppercase text-white transition hover:bg-black disabled:opacity-40">Quick Add +</button>
        </div>
      </div>
    </div>
  );
}