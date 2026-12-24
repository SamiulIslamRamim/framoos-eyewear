"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Feather, Heart, ShieldCheck, Truck } from "lucide-react";
import { cn } from "@/lib/utils";
import { taka } from "@/lib/format";
import { img } from "@/lib/img";
import type { ProductDetail } from "@/lib/catalog";
import { addToBag, toggleWish } from "@/lib/store-actions";
import { useUI } from "@/stores/ui";
import { useWishlist } from "@/stores/wishlist";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type Slide = { url: string; variantIndex: number };

export function PdpMain({ p, children }: { p: ProductDetail; children?: React.ReactNode }) {
  const router = useRouter();
  const [ci, setCi] = useState(0);
  const [gi, setGi] = useState(0);
  const [pendingAction, setPendingAction] = useState<"cart" | "buy" | null>(null);
  const liked = useWishlist((s) => s.items.some((i) => i.id === p.id));
  const trackRef = useRef<HTMLDivElement>(null);
  const giRef = useRef(0);

  const slides = useMemo<Slide[]>(() => {
    const out: Slide[] = [];
    const seen = new Set<string>();
    p.variants.forEach((v, variantIndex) => {
      const imgs = (v.images?.length ? v.images : (v.imageUrl ? [v.imageUrl] : [])).filter(Boolean);
      for (const url of imgs) {
        if (seen.has(url)) continue;
        seen.add(url);
        out.push({ url, variantIndex });
      }
    });
    // Shared/gallery images: keep them after variant images (no variant switch).
    for (const url of p.images) {
      if (!url || seen.has(url)) continue;
      seen.add(url);
      out.push({ url, variantIndex: -1 });
    }
    return out.length ? out : [{ url: p.variants[0]?.imageUrl ?? "", variantIndex: 0 }].filter((s) => s.url);
  }, [p.variants, p.images]);

  const v = ci >= 0 ? (p.variants[ci] ?? p.variants[0]) : null;
  const save = p.originalPrice && p.originalPrice > p.price ? p.originalPrice - p.price : 0;

  useEffect(() => { giRef.current = gi; }, [gi]);

  const scrollToIndex = (i: number, behavior: ScrollBehavior = "smooth") => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior });
  };

  const goTo = (i: number) => {
    const next = Math.max(0, Math.min(i, slides.length - 1));
    setGi(next);
    const slide = slides[next];
    if (slide) setCi(slide.variantIndex >= 0 ? slide.variantIndex : -1);
    scrollToIndex(next);
  };

  const selectVariant = (variantIndex: number) => {
    setCi(variantIndex);
    const first = slides.findIndex((s) => s.variantIndex === variantIndex);
    if (first >= 0) {
      setGi(first);
      scrollToIndex(first);
    } else {
      setGi(0);
      scrollToIndex(0, "auto");
    }
  };

  const onSlide = () => {
    const el = trackRef.current;
    if (!el) return;
    const w = el.clientWidth || 1;
    const next = Math.round(el.scrollLeft / w);
    if (next === giRef.current || next < 0 || next >= slides.length) return;
    setGi(next);
    const slide = slides[next];
    if (!slide) return;
    if (slide.variantIndex >= 0) {
      if (slide.variantIndex !== ci) setCi(slide.variantIndex);
    } else if (ci !== -1) {
      setCi(-1); // shared/gallery image: don't lock a color
    }
  };

  // Keep ci in sync when slides change (e.g. initial render)
  useEffect(() => {
    const slide = slides[gi];
    if (!slide) return;
    if (slide.variantIndex >= 0) {
      if (slide.variantIndex !== ci) setCi(slide.variantIndex);
    } else if (ci !== -1) {
      setCi(-1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slides.length]);

  const buyNow = () => {
    if (!p.inStock) return;
    if (!v) { setPendingAction("buy"); return; }
    if (v.inStock === false) return;
    const params = new URLSearchParams({ buy: p.slug, color: v.colorName });
    router.push(`/checkout?${params.toString()}`);
  };

  const addToCart = () => {
    if (!p.inStock) return;
    if (!v) { setPendingAction("cart"); return; }
    if (v.inStock === false) return;
    addToBag(p, ci);
    useUI.getState().set({ cartOpen: true });
  };

  const chooseColor = (variantIndex: number) => {
    const chosen = p.variants[variantIndex];
    if (!chosen || !p.inStock || chosen.inStock === false) return;
    selectVariant(variantIndex);
    const action = pendingAction;
    setPendingAction(null);
    if (action === "buy") {
      const params = new URLSearchParams({ buy: p.slug, color: chosen.colorName });
      router.push(`/checkout?${params.toString()}`);
    } else if (action === "cart") {
      addToBag(p, variantIndex);
      useUI.getState().set({ cartOpen: true });
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
      {/* Gallery */}
      <div className="min-w-0 space-y-4 lg:col-span-6">
        <div className="group relative aspect-[4/3] overflow-hidden rounded-3xl border border-brand-border bg-brand-offwhite">
          <span className="pointer-events-none absolute left-4 top-4 z-10 rounded-full bg-brand-dark px-3 py-1 text-[10px] font-extrabold uppercase tracking-widest text-white">
            {p.inStock ? "In Stock" : "Sold Out"}
          </span>
          <button onClick={() => toggleWish(p)} aria-label="Favorite" className="absolute right-4 top-4 z-10 rounded-full bg-white/80 p-2.5 shadow-sm transition hover:bg-white">
            <Heart className={cn("size-5", liked && "fill-accent-pink text-accent-pink")} />
          </button>
          <div
            ref={trackRef}
            onScroll={onSlide}
            className="flex size-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {(slides.length ? slides : [{ url: "", variantIndex: 0 }]).map((slide, i) => (
              <div key={`${slide.url}-${i}`} className="flex h-full w-full min-w-full shrink-0 snap-center items-center justify-center p-4 sm:p-8">
                {slide.url ? (
                  <img src={img(slide.url, 1200)} alt={`${p.title} - ${p.variants[slide.variantIndex]?.colorName ?? ""}`} className="mx-auto max-h-full w-full max-w-full object-contain transition duration-500 group-hover:scale-105" />
                ) : null}
              </div>
            ))}
          </div>
          {slides.length > 1 && (
            <div className="absolute inset-x-0 bottom-3 z-10 flex items-center justify-center gap-1.5">
              {slides.map((s, i) => (
                <button key={`${s.url}-${i}`} onClick={() => goTo(i)} aria-label={`Image ${i + 1}`}
                  className={cn("h-1.5 rounded-full transition-all", i === gi ? "w-4 bg-brand-dark" : "w-1.5 bg-brand-dark/25")} />
              ))}
            </div>
          )}
        </div>
        {slides.length > 1 && (
          <div className="grid grid-cols-5 gap-2 sm:gap-3">
            {slides.slice(0, 10).map((s, i) => (
              <button key={`${s.url}-thumb-${i}`} onClick={() => goTo(i)}
                className={cn("aspect-square overflow-hidden rounded-xl border-2 bg-brand-offwhite p-1 transition", i === gi ? "border-brand-dark" : "border-transparent hover:border-brand-border")}>
                <img src={img(s.url, 300)} alt="" className="mx-auto size-full object-contain" />
              </button>
            ))}
          </div>
        )}
        <div className="grid grid-cols-3 gap-2 pt-4 text-center sm:gap-3">
          {[
            [Feather, "Ultra Light", p.weight ? `Only ${p.weight}` : "Featherlight build"],
            [ShieldCheck, "1 Year Warranty", "Frame Damage Coverage"],
            [Truck, "Fast Shipping", "2-3 Days Nationwide"],
          ].map(([Icon, t, d]) => {
            const I = Icon as typeof Feather;
            return (
              <div key={t as string} className="rounded-2xl border border-brand-border bg-brand-offwhite p-2.5 sm:p-3">
                <I className="mx-auto mb-1 size-5 text-accent-neon" />
                <p className="text-xs font-bold">{t as string}</p><p className="text-[10px] text-brand-muted">{d as string}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Buy box */}
      <div className="min-w-0 space-y-6 lg:col-span-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-accent-neon">{p.badges.includes("PREMIUM") ? "FRAMOOS Premium Series" : p.brand}</span>
          <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">{p.title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-brand-muted">{p.description}</p>
        </div>

        <div className="flex flex-wrap items-baseline gap-3 rounded-2xl border border-brand-border bg-brand-offwhite p-4">
          <span className="text-3xl font-extrabold">{taka(p.price)}</span>
          {save > 0 && <><span className="text-sm text-brand-muted line-through">{taka(p.originalPrice!)}</span>
            <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">Save {taka(save)}</span></>}
          <span className="ml-auto text-xs font-medium text-brand-muted">Frame Only</span>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider">
            Color: <span className={v ? "font-extrabold" : "font-semibold text-amber-700"}>{v?.colorName ?? "Select a color"}</span>
          </p>
          <div className="flex flex-wrap items-center gap-3">
            {p.variants.map((c, i) => {
              const unavailable = !p.inStock || c.inStock === false;
              return (
                <button key={i} onClick={() => selectVariant(i)} title={c.colorName} aria-label={c.colorName}
                  className={cn(
                    "relative size-9 rounded-full border border-brand-border transition",
                    i === ci && "ring-2 ring-brand-dark ring-offset-2",
                    unavailable && "opacity-35"
                  )}
                  style={{ background: c.hex }}>
                  {unavailable && <span className="pointer-events-none absolute inset-x-1 top-1/2 h-px -translate-y-1/2 rotate-45 bg-brand-dark/60" />}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-brand-muted">Swipe images to see other colors — the selected color updates automatically. On gallery images, please choose a color before buying.</p>
        </div>

        <div className="space-y-3 border-b border-brand-border pb-6">
          <button disabled={!p.inStock || v?.inStock === false} onClick={addToCart}
            className="w-full rounded-2xl bg-brand-dark py-4 text-sm font-bold text-white transition hover:bg-black disabled:opacity-50">
            {!p.inStock ? "Sold Out" : v?.inStock === false ? "Selected Color Unavailable" : !v ? "Select a Color to Add" : "Add to Bag"}
          </button>
          <button disabled={!p.inStock || v?.inStock === false} onClick={buyNow}
            className="w-full rounded-2xl border border-brand-dark bg-white py-4 text-sm font-bold text-brand-dark transition hover:bg-brand-offwhite disabled:opacity-50">
            {!v ? "Select a Color to Buy" : `Buy Now — ${taka(p.price)}`}
          </button>
          <p className="text-center text-[11px] text-brand-muted">Want different colors? Add each color to your bag, then checkout together.</p>
        </div>

        {children}
      </div>

      <Dialog open={!!pendingAction} onOpenChange={(o) => { if (!o) setPendingAction(null); }}>
        <DialogContent className="max-h-[85vh] max-w-[calc(100vw-2rem)] overflow-y-auto rounded-3xl p-5 sm:max-w-md sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-lg font-extrabold">Select a color</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-brand-muted">Choose a color first, then we’ll continue.</p>
          <div className="mt-2 grid gap-2">
            {p.variants.map((c, i) => {
              const unavailable = !p.inStock || c.inStock === false;
              return (
                <button
                  key={`${c.colorName}-${i}`}
                  type="button"
                  disabled={unavailable}
                  onClick={() => chooseColor(i)}
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-2xl border border-brand-border px-4 py-3 text-left transition hover:border-brand-dark/40",
                    unavailable && "cursor-not-allowed opacity-45"
                  )}
                >
                  <span className="flex items-center gap-3">
                    <span className="relative size-8 rounded-full border border-brand-border" style={{ background: c.hex }}>
                      {unavailable && <span className="pointer-events-none absolute inset-x-1 top-1/2 h-px -translate-y-1/2 rotate-45 bg-brand-dark/60" />}
                    </span>
                    <span className="text-sm font-semibold">{c.colorName}</span>
                  </span>
                  <span className="text-xs text-brand-muted">
                    {unavailable ? "Unavailable" : pendingAction === "buy" ? "Buy this color" : "Add this color"}
                  </span>
                </button>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
