"use client";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils";
import type { ProductCardData } from "@/lib/catalog";
import { ProductCard } from "./product-card";

export function CuratedCatalog({ products }: { products: ProductCardData[] }) {
  const [brand, setBrand] = useState("All");
  const brands = ["All", ...Array.from(new Set(products.map((p) => p.brand)))];
  const shown = brand === "All" ? products : products.filter((p) => p.brand === brand);

  return (
    <section id="catalog" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-6 border-b border-brand-border pb-6 md:flex-row md:items-end">
        <div>
          <div className="mb-1 flex items-center gap-2 font-mono text-xs text-brand-muted">
            <span className="font-bold uppercase text-brand-dark">Frames Registry</span>•<span className="font-bold text-accent-neon">2026 COLLECTION</span>
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">CURATED CATALOG</h2>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-2 font-mono text-xs md:pb-0">
          {brands.map((b) => (
            <button key={b} onClick={() => setBrand(b)}
              className={cn("whitespace-nowrap rounded-full border px-5 py-2.5 font-bold transition",
                b === brand ? "border-brand-dark bg-brand-dark text-white" : "border-brand-border bg-brand-offwhite hover:bg-brand-gray")}>{b}</button>
          ))}
        </div>
      </div>
      {shown.length ? (
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">{shown.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      ) : <p className="py-16 text-center font-mono text-sm text-brand-muted">No frames in the catalog yet.</p>}
      <div className="mt-10 text-center">
        <Link href="/catalog" className="inline-block rounded-full border-2 border-brand-dark px-8 py-3 font-mono text-xs font-bold uppercase transition hover:bg-brand-dark hover:text-white">View All Frames</Link>
      </div>
    </section>
  );
}