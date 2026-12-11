import Link from "next/link";
import type { Metadata } from "next";
import { getCatalog, getFacets } from "@/lib/catalog";
import { filtersToQuery, parseFilters } from "@/lib/catalog-url";
import { ProductCard } from "@/components/store/product-card";
import { CatalogSidebar, MobileFilters, SortSelect } from "@/components/store/catalog-filters";

export const metadata: Metadata = { title: "All Frames — FRAMOOS°" };

export default async function CatalogPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const f = parseFilters(await searchParams);
  const [{ items, total, pages }, facets] = await Promise.all([getCatalog(f), getFacets()]);
  const page = Math.min(f.page, pages);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-brand-border pb-6">
        <div className="mb-1 font-mono text-xs font-bold uppercase text-accent-neon">Frames Registry</div>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">ALL FRAMES</h1>
      </div>
      <div className="grid gap-10 lg:grid-cols-[240px_1fr]">
        <CatalogSidebar f={f} brands={facets.brands} materials={facets.materials} bounds={facets.bounds} />
        <div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <MobileFilters f={f} brands={facets.brands} materials={facets.materials} bounds={facets.bounds} />
              <p className="font-mono text-sm font-bold">{total} {total === 1 ? "Frame" : "Frames"} Found{f.q && <span className="font-normal text-brand-muted"> for “{f.q}”</span>}</p>
            </div>
            <SortSelect f={f} />
          </div>
          {items.length ? (
            <div className="grid gap-8 sm:grid-cols-2 xl:grid-cols-3">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
          ) : (
            <div className="rounded-3xl border border-dashed border-brand-border py-24 text-center font-mono text-sm text-brand-muted">
              No frames match these filters. <Link href="/catalog" className="font-bold text-brand-dark underline">Clear filters</Link>
            </div>
          )}
          {pages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-4 font-mono text-xs font-bold">
              {page > 1 && <Link href={filtersToQuery({ ...f, page: page - 1 })} className="rounded-full border border-brand-border px-5 py-2.5 hover:border-brand-dark">← Prev</Link>}
              <span className="text-brand-muted">Page {page} of {pages}</span>
              {page < pages && <Link href={filtersToQuery({ ...f, page: page + 1 })} className="rounded-full border border-brand-border px-5 py-2.5 hover:border-brand-dark">Next →</Link>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}