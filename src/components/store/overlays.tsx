"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useState } from "react";
import { Minus, Plus, Search, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { SITE } from "@/lib/config";
import { taka } from "@/lib/format";
import { img } from "@/lib/img";
import { addToBag } from "@/lib/store-actions";
import type { ProductCardData } from "@/lib/catalog";
import { cartSubtotal, lineTotal, useCart } from "@/stores/cart";
import { useUI } from "@/stores/ui";
import { useWishlist } from "@/stores/wishlist";
import { formatMeasure, useUnit } from "@/stores/unit";

export function Overlays() {
  return (<><SearchModal /><QuickView /><WishlistModal /><CartDrawer /></>);
}

function SearchModal() {
  const open = useUI((s) => s.searchOpen);
  const set = useUI((s) => s.set);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<ProductCardData[]>([]);

  useEffect(() => {
    if (q.trim().length < 2) return;
    const ctl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`/api/search?q=${encodeURIComponent(q.trim())}`, { signal: ctl.signal });
        setResults(await r.json());
      } catch {}
    }, 200);
    return () => { clearTimeout(t); ctl.abort(); };
  }, [q]);

  const shown = q.trim().length < 2 ? [] : results;
  const close = () => set({ searchOpen: false });

  return (
    <Dialog open={open} onOpenChange={(o) => set({ searchOpen: o })}>
      <DialogContent className="top-24 max-w-xl translate-y-0 gap-0 rounded-3xl p-6 font-mono">
        <DialogHeader className="sr-only"><DialogTitle>Search frames</DialogTitle></DialogHeader>
        <div className="flex items-center gap-3 border-b border-brand-border pb-4">
          <Search className="size-5 text-brand-muted" />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search Gentle Monster, Oakley, Titanium..."
            className="w-full text-sm font-bold outline-none" />
        </div>
        <div className="mt-4 max-h-72 space-y-2 overflow-y-auto">
          {shown.map((p) => (
            <Link key={p.id} href={`/product/${p.slug}`} onClick={close}
              className="flex items-center gap-3 rounded-2xl border border-brand-border p-2 hover:border-brand-dark">
              {p.variants[0]?.imageUrl ? (
                <img src={img(p.variants[0]?.imageUrl, 120)} alt="" className="size-12 rounded-xl bg-brand-offwhite object-contain" />
              ) : (
                <div className="size-12 rounded-xl bg-brand-offwhite" aria-hidden="true" />
              )}
              <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{p.title}</p><p className="text-[11px] text-brand-muted">{p.brand}</p></div>
              <span className="text-sm font-bold">{taka(p.price)}</span>
            </Link>
          ))}
          {q.trim().length >= 2 && !shown.length && <p className="py-6 text-center text-xs text-brand-muted">No frames found.</p>}
          {q.trim().length < 2 && <p className="py-6 text-center text-xs text-brand-muted">Type above to search the frames catalog...</p>}
          {shown.length > 0 && (
            <Link href={`/catalog?q=${encodeURIComponent(q.trim())}`} onClick={close} className="block pt-2 text-center text-xs font-bold text-accent-neon">
              See all results →
            </Link>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function QuickView() {
  const p = useUI((s) => s.quickView);
  const set = useUI((s) => s.set);
  const [vi, setVi] = useState(0);
  const v = p?.variants[vi] ?? p?.variants[0];

  return (
    <Dialog open={!!p} onOpenChange={(o) => { if (!o) { set({ quickView: null }); setVi(0); } }}>
      <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto rounded-3xl p-6 sm:p-8">
        {p && v && (
          <>
            <DialogHeader><DialogTitle className="text-xl font-extrabold">{p.title}</DialogTitle></DialogHeader>
            <p className="-mt-2 font-mono text-xs font-bold uppercase text-brand-muted">{p.brand}</p>
            <div className="rounded-2xl border border-brand-border bg-brand-offwhite p-4">
              {v.imageUrl ? (
                <img src={img(v.imageUrl, 800)} alt={p.title} className="mx-auto h-56 object-contain" />
              ) : null}
            </div>
            <div className="flex gap-2">
              {p.variants.map((x, i) => (
                <button key={i} onClick={() => setVi(i)} title={x.colorName} aria-label={x.colorName}
                  className={`size-6 rounded-full border ${i === vi ? "ring-2 ring-brand-dark ring-offset-2" : ""}`} style={{ background: x.hex }} />
              ))}
              <span className="ml-2 self-center font-mono text-xs text-brand-muted">{v.colorName}</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs">
              {[["Lens", `${p.lensWidth} mm`], ["Bridge", `${p.bridge} mm`], ["Temple", `${p.temple} mm`]].map(([k, val]) => (
                <div key={k} className="rounded-xl border border-brand-border bg-brand-offwhite p-2"><span className="block text-[10px] uppercase text-brand-muted">{k}</span><strong>{val}</strong></div>
              ))}
            </div>
            <ul className="space-y-1 font-mono text-xs text-brand-muted">
              {p.material && <li>Material: <b className="text-brand-dark">{p.material}</b></li>}
              {p.lensCoating && <li>Glass: <b className="text-brand-dark">{p.lensCoating}</b></li>}
              {p.weight && <li>Weight: <b className="text-brand-dark">{p.weight}</b></li>}
              {p.faceMatch && <li>Best for: <b className="text-brand-dark">{p.faceMatch}</b></li>}
            </ul>
            <div className="flex items-center justify-between border-t border-brand-border pt-4">
              <span className="font-mono text-2xl font-extrabold">{taka(p.price)}</span>
              <Link href={`/product/${p.slug}`} onClick={() => set({ quickView: null })} className="font-mono text-xs font-bold underline">Full details →</Link>
            </div>
            <div className="flex gap-2 font-mono text-xs font-bold uppercase">
              <button onClick={() => addToBag(p, vi)} disabled={!p.inStock} className="flex-1 rounded-2xl bg-brand-dark py-3.5 text-white hover:bg-black disabled:opacity-50">
                {p.inStock ? "Add to Bag" : "Sold Out"}
              </button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function WishlistModal() {
  const open = useUI((s) => s.wishlistOpen);
  const set = useUI((s) => s.set);
  const items = useWishlist((s) => s.items);
  const remove = useWishlist((s) => s.remove);
  return (
    <Dialog open={open} onOpenChange={(o) => set({ wishlistOpen: o })}>
      <DialogContent className="max-w-md rounded-3xl p-6">
        <DialogHeader><DialogTitle className="font-mono text-lg font-extrabold">Saved Favorites ❤️</DialogTitle></DialogHeader>
        <div className="max-h-80 space-y-3 overflow-y-auto font-mono text-xs">
          {!items.length && <p className="py-8 text-center text-brand-muted">No saved frames yet.</p>}
          {items.map((i) => (
            <div key={i.id} className="flex items-center gap-3 rounded-2xl border border-brand-border p-2">
              {i.image ? (
                <img src={img(i.image, 120)} alt="" className="size-14 rounded-xl bg-brand-offwhite object-contain" />
              ) : (
                <div className="size-14 rounded-xl bg-brand-offwhite" aria-hidden="true" />
              )}
              <Link href={`/product/${i.slug}`} onClick={() => set({ wishlistOpen: false })} className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{i.title}</p><p className="text-brand-muted">{i.brand} · {taka(i.price)}</p>
              </Link>
              <button onClick={() => remove(i.id)} aria-label="Remove" className="p-2 text-brand-muted hover:text-red-500"><Trash2 className="size-4" /></button>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function CartDrawer() {
  const open = useUI((s) => s.cartOpen);
  const set = useUI((s) => s.set);
  const { items, setQty, remove } = useCart();
  const subtotal = cartSubtotal(items);
  const hasFreeDelivery = items.some((i) => i.freeDelivery);
  const pct = hasFreeDelivery ? 100 : Math.min(100, Math.round((subtotal / SITE.freeShippingThreshold) * 100));
  const left = Math.max(0, SITE.freeShippingThreshold - subtotal);

  return (
    <Sheet open={open} onOpenChange={(o) => set({ cartOpen: o })}>
      <SheetContent side="right" className="flex h-dvh w-[min(100vw,28rem)] max-w-[calc(100vw-0.5rem)] flex-col gap-0 overflow-hidden p-4 sm:max-w-md sm:p-6">
        <SheetHeader className="border-b border-brand-border p-0 pb-4 pr-10">
          <SheetTitle className="font-mono text-base font-extrabold sm:text-lg">Your Shopping Bag</SheetTitle>
        </SheetHeader>
        <div className="my-4 space-y-2 rounded-2xl border border-brand-border bg-brand-offwhite p-3 font-mono text-[11px] sm:p-3.5 sm:text-xs">
          <div className="flex items-start justify-between gap-3 font-bold">
            <span className="min-w-0 leading-relaxed">
              {hasFreeDelivery
                ? "Free delivery is active for an item in your bag."
                : left > 0
                  ? `Add ${taka(left)} for Free Delivery`
                  : "You've unlocked Free Delivery"}
            </span>
            <span className="shrink-0 text-accent-neon">{pct}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-gray-200"><div className="h-full bg-accent-neon transition-all duration-500" style={{ width: `${pct}%` }} /></div>
        </div>
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overflow-x-hidden pr-1">
          {!items.length && <p className="py-12 text-center font-mono text-xs text-brand-muted">Your shopping bag is empty.</p>}
          {items.map((i) => (
            <div key={i.key} className="flex gap-3">
              {i.image ? (
                <img src={img(i.image, 160)} alt="" className="size-16 shrink-0 rounded-2xl border border-brand-border bg-brand-offwhite object-contain sm:size-20" />
              ) : (
                <div className="size-16 shrink-0 rounded-2xl border border-brand-border bg-brand-offwhite sm:size-20" aria-hidden="true" />
              )}
              <div className="min-w-0 flex-1 font-mono text-xs">
                <p className="truncate text-sm font-bold">{i.title}</p>
                <p className="truncate text-brand-muted">{i.colorName}{i.lensType ? ` · ${i.lensType} / ${i.lensPower}` : ""}</p>
                {i.freeDelivery && <p className="mt-0.5 text-[10px] font-semibold text-emerald-700">Free delivery</p>}
                <div className="mt-2 flex items-center gap-2">
                  <button onClick={() => setQty(i.key, i.qty - 1)} className="rounded-full border p-1" aria-label="Less"><Minus className="size-3" /></button>
                  <span className="w-5 text-center font-bold">{i.qty}</span>
                  <button onClick={() => setQty(i.key, i.qty + 1)} className="rounded-full border p-1" aria-label="More"><Plus className="size-3" /></button>
                </div>
              </div>
              <div className="flex shrink-0 flex-col items-end justify-between font-mono text-xs font-bold sm:text-sm">
                <span>{taka(lineTotal(i))}</span>
                <button onClick={() => remove(i.key)} aria-label="Remove" className="text-brand-muted hover:text-red-500"><Trash2 className="size-4" /></button>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-auto shrink-0 space-y-3 border-t border-brand-border bg-white pt-4 font-mono text-xs sm:space-y-4 sm:pt-6">
          <div className="flex justify-between text-sm font-bold"><span>Subtotal</span><span>{taka(subtotal)}</span></div>
          <p className="text-[10px] leading-relaxed text-brand-muted">
            {hasFreeDelivery ? "Delivery is free for this order." : "Delivery calculated at checkout."}
          </p>
          <Link href="/checkout" onClick={() => set({ cartOpen: false })} aria-disabled={!items.length}
            className={`block w-full rounded-full bg-brand-dark py-3.5 text-center font-bold uppercase text-white hover:bg-black sm:py-4 ${!items.length ? "pointer-events-none opacity-50" : ""}`}>
            Proceed to Checkout
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  );
}
