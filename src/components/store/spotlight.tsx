"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Eye, Flame } from "lucide-react";
import { cn } from "@/lib/utils";
import { taka } from "@/lib/format";
import { img } from "@/lib/img";
import type { ProductCardData } from "@/lib/catalog";
import { addToBag } from "@/lib/store-actions";
import { useUI } from "@/stores/ui";

export function Spotlight({ products }: { products: ProductCardData[] }) {
  const [i, setI] = useState(0);
  const [c, setC] = useState(0);
  const set = useUI((s) => s.set);
  const router = useRouter();
  const sliderRef = useRef<HTMLDivElement>(null);
  const p = products[i];
  const v = p.variants[c] ?? p.variants[0];
  const pct = Math.min(100, Math.round((p.stockQty / 16) * 100));

  useEffect(() => {
    const el = sliderRef.current;
    if (el) el.scrollTo({ left: 0, behavior: "auto" });
  }, [i]);

  const onSlide = () => {
    const el = sliderRef.current;
    if (!el) return;
    const w = el.clientWidth || 1;
    const next = Math.round(el.scrollLeft / w);
    if (next !== c && next >= 0 && next < p.variants.length) setC(next);
  };

  const goToSlide = (j: number) => {
    setC(j);
    const el = sliderRef.current;
    if (!el) return;
    el.scrollTo({ left: j * el.clientWidth, behavior: "smooth" });
  };

  return (
    <section className="bg-grid-pattern relative overflow-hidden px-4 pb-16 pt-8 sm:px-6 lg:px-8 lg:py-16">
      <div className="mx-auto grid max-w-7xl items-center gap-6 lg:grid-cols-12 lg:gap-10">
        <div className="space-y-6 lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <span className="flex items-center gap-2 rounded-full bg-brand-dark px-3.5 py-1 font-bold uppercase tracking-wider text-white">
              <span className="size-2 animate-ping rounded-full bg-accent-lime" /> SPOTLIGHT DROP
            </span>
            <span className="rounded-full border border-amber-300 bg-amber-100 px-3 py-1 font-bold uppercase text-amber-900">🔥 TOP SELLER THIS WEEK</span>
          </div>
          <h1 className="text-5xl font-extrabold leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl">
            SPOTLIGHT<span className="text-accent-neon">°</span><br />
            <span className="bg-gradient-to-r from-accent-neon via-accent-blue to-brand-dark bg-clip-text font-serif font-normal italic text-transparent">FEATURED DROP</span>
          </h1>

          <div className="space-y-3 rounded-3xl border-2 border-brand-dark bg-brand-offwhite p-4 shadow-xl sm:space-y-4 sm:p-6">
            <div className="flex items-center justify-between gap-2 font-mono text-[10px] sm:text-xs">
              <span className="font-extrabold uppercase tracking-wider">FEATURE FRAME #{String(i + 1).padStart(2, "0")}</span>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-bold text-emerald-600 sm:px-2.5 sm:py-1">IN STOCK • READY TO SHIP</span>
            </div>
            <div className="space-y-1">
              <h3 className="text-xl font-extrabold tracking-tight sm:text-2xl">{p.title}</h3>
              <p className="text-[11px] font-medium leading-relaxed text-brand-muted sm:text-xs">{p.description}</p>
            </div>

            {/* Mobile: image card shown right under title */}
            <div className="lg:hidden">
              <div
                role="link"
                tabIndex={0}
                onClick={() => router.push(`/product/${p.slug}`)}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") router.push(`/product/${p.slug}`); }}
                className="card-optix cursor-pointer overflow-hidden rounded-3xl border border-brand-border bg-brand-offwhite p-3 shadow-xl"
              >
                <div className="mb-2 flex items-center justify-between border-b border-brand-border pb-2 font-mono text-[10px] text-brand-muted">
                  <span className="font-bold text-brand-dark">FEATURED MODEL: {p.stamp}</span>
                  <span className="font-bold text-accent-neon">{p.ratingCount > 0 ? `★ ${p.rating.toFixed(1)}/5 (${p.ratingCount} REVIEWS)` : "★ NEW DROP"}</span>
                </div>
                <div
                  ref={sliderRef}
                  onScroll={onSlide}
                  className="flex h-44 snap-x snap-mandatory overflow-x-auto overflow-y-hidden rounded-2xl border border-brand-border bg-white scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                  {p.variants.map((x, j) => (
                    <div key={j} className="relative flex h-full min-w-full snap-center items-center justify-center">
                      {x.imageUrl && (
                        <Image src={img(x.imageUrl, 1000)} alt={`${p.title} - ${x.colorName}`} fill unoptimized sizes="100vw"
                          className="object-contain p-3 drop-shadow-md" />
                      )}
                    </div>
                  ))}
                </div>
                {p.variants.length > 1 && (
                  <div className="mt-2 flex items-center justify-center gap-1.5">
                    {p.variants.map((x, j) => (
                      <button key={j} onClick={(e) => { e.stopPropagation(); goToSlide(j); }} aria-label={`View ${x.colorName}`}
                        className={cn("h-1.5 rounded-full transition-all", j === c ? "w-4 bg-brand-dark" : "w-1.5 bg-brand-border")} />
                    ))}
                  </div>
                )}
                <div className="mt-3 grid grid-cols-3 gap-1.5 border-t border-brand-border pt-2 text-center font-mono text-[10px]">
                  {[["Lens Width", `${p.lensWidth} mm`], ["Bridge Size", `${p.bridge} mm`], ["Weight", p.weight || "—"]].map(([k, val], n) => (
                    <div key={k} className="rounded-xl border border-brand-border bg-white px-1.5 py-1.5">
                      <span className="block text-[8px] uppercase text-brand-muted">{k}</span>
                      <strong className={n === 2 ? "text-accent-neon" : ""}>{val}</strong>
                    </div>
                  ))}
                </div>
              </div>
              {products.length > 1 && (
                <div className="mt-2 flex items-center justify-between gap-2 overflow-x-auto rounded-2xl border border-brand-border bg-white p-2 font-mono shadow-md">
                  <span className="whitespace-nowrap px-1 text-[10px] font-bold uppercase tracking-wider text-brand-muted">Alternate Highlights:</span>
                  <div className="flex gap-2">
                    {products.map((x, j) => {
                      const thumb = x.variants[0]?.imageUrl;
                      return (
                        <button key={x.id} onClick={() => { setI(j); setC(0); }} aria-label={x.title}
                          className={cn("relative size-12 rounded-xl border bg-brand-offwhite p-1 transition hover:border-brand-dark", j === i ? "border-brand-dark" : "border-brand-border")}>
                          {thumb && <Image src={img(thumb, 200)} alt="" fill unoptimized sizes="48px" className="object-contain p-1" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
            <div className="space-y-1 font-mono text-xs sm:space-y-1.5">
              <div className="flex items-center justify-between text-[10px] sm:text-[11px]">
                <span className="flex items-center gap-1 font-bold text-red-600"><Flame className="size-3.5" /> {p.stockQty <= 10 ? "High Demand" : "Popular"}</span>
                <span className="font-bold">{p.stockQty <= 10 ? `Only ${p.stockQty} frames remaining!` : "In stock"}</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-gray-200 sm:h-2"><div className="h-full bg-red-500 transition-all duration-500" style={{ width: `${pct}%` }} /></div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-brand-border pt-2 sm:gap-4">
              <div><span className="block font-mono text-[10px] uppercase text-brand-muted">Retail Price</span><span className="font-mono text-2xl font-extrabold sm:text-3xl">{taka(p.price)}</span></div>
              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="text-[10px] font-bold uppercase text-brand-muted">Color:</span>
                {p.variants.map((x, j) => (
                  <button key={j} onClick={() => goToSlide(j)} title={x.colorName} aria-label={x.colorName}
                    className={cn("size-5 rounded-full border-2 border-brand-border transition hover:scale-110", j === c && "ring-2 ring-brand-dark ring-offset-1")} style={{ background: x.hex }} />
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2 pt-1 font-mono sm:gap-3 sm:pt-2">
              <button onClick={() => addToBag(p, c)} className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-brand-dark py-3 text-[11px] font-bold uppercase tracking-wider text-white shadow-lg transition hover:bg-black sm:py-4 sm:text-xs">
                Add Spotlight To Bag <ArrowRight className="size-4 text-accent-lime" />
              </button>
              <button onClick={() => set({ quickView: p })} aria-label="View specs" className="rounded-2xl border border-brand-border bg-white p-3 transition hover:border-brand-dark sm:p-4"><Eye className="size-5" /></button>
            </div>
          </div>
        </div>

        <div className="hidden lg:col-span-6 lg:block">
          <div
            role="link"
            tabIndex={0}
            onClick={() => router.push(`/product/${p.slug}`)}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") router.push(`/product/${p.slug}`); }}
            className="card-optix cursor-pointer overflow-hidden rounded-3xl border border-brand-border bg-brand-offwhite p-6 shadow-xl sm:p-8"
          >
            <div className="mb-4 flex items-center justify-between border-b border-brand-border pb-3 font-mono text-xs text-brand-muted">
              <span className="font-bold text-brand-dark">FEATURED MODEL: {p.stamp}</span>
              <span className="font-bold text-accent-neon">{p.ratingCount > 0 ? `★ ${p.rating.toFixed(1)}/5 (${p.ratingCount} REVIEWS)` : "★ NEW DROP"}</span>
            </div>
            <div className="relative flex h-64 items-center justify-center overflow-hidden rounded-2xl border border-brand-border bg-white sm:h-80">
              {v.imageUrl && (
                <Image src={img(v.imageUrl, 1000)} alt={p.title} fill unoptimized sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-contain p-6 drop-shadow-md transition duration-500 hover:scale-110" />
              )}
            </div>
            <div className="mt-6 grid grid-cols-3 gap-2 border-t border-brand-border pt-4 text-center font-mono text-xs">
              {[["Lens Width", `${p.lensWidth} mm`], ["Bridge Size", `${p.bridge} mm`], ["Weight", p.weight || "—"]].map(([k, val], n) => (
                <div key={k} className="rounded-xl border border-brand-border bg-white p-2.5">
                  <span className="block text-[10px] uppercase text-brand-muted">{k}</span>
                  <strong className={n === 2 ? "text-accent-neon" : ""}>{val}</strong>
                </div>
              ))}
            </div>
          </div>
          {products.length > 1 && (
            <div className="mt-4 flex items-center justify-between gap-2 overflow-x-auto rounded-2xl border border-brand-border bg-white p-3 font-mono shadow-md">
              <span className="whitespace-nowrap px-2 text-[10px] font-bold uppercase tracking-wider text-brand-muted">Alternate Highlights:</span>
              <div className="flex gap-2">
                {products.map((x, j) => {
                  const thumb = x.variants[0]?.imageUrl;
                  return (
                    <button key={x.id} onClick={() => { setI(j); setC(0); }} aria-label={x.title}
                      className={cn("relative size-12 rounded-xl border bg-brand-offwhite p-1 transition hover:border-brand-dark", j === i ? "border-brand-dark" : "border-brand-border")}>
                      {thumb && <Image src={img(thumb, 200)} alt="" fill unoptimized sizes="48px" className="object-contain p-1" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}