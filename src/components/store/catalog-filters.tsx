"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { taka } from "@/lib/format";
import { filtersToQuery, MATERIALS, type CatalogFilters, type Collection, type Sort } from "@/lib/catalog-url";

type Props = { f: CatalogFilters; brands: { name: string; slug: string }[]; bounds: { min: number; max: number } };

const COLLECTIONS: { v: Collection | null; label: string }[] = [
  { v: null, label: "All Frames" }, { v: "new", label: "New Arrivals" }, { v: "best", label: "Best Sellers" }, { v: "limited", label: "Limited Drops" },
];
const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
const h = "mb-3 font-mono text-[11px] font-bold uppercase tracking-widest text-brand-dark";

function FilterPanel({ f, brands, bounds }: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [range, setRange] = useState<[number, number]>([f.min ?? bounds.min, f.max ?? bounds.max]);
  const go = (patch: Partial<CatalogFilters>) => start(() => router.push(filtersToQuery({ ...f, ...patch, page: 1 }), { scroll: false }));

  return (
    <div className={cn("space-y-8 font-mono text-sm", pending && "opacity-60")}>
      <div>
        <p className={h}>Collection</p>
        <div className="space-y-1">
          {COLLECTIONS.map((c) => (
            <button key={c.label} onClick={() => go({ collection: c.v })}
              className={cn("block w-full rounded-xl px-3 py-2 text-left text-xs font-semibold transition", f.collection === c.v ? "bg-brand-dark text-white" : "hover:bg-brand-gray")}>
              {c.label}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className={h}>Brand</p>
        <div className="space-y-2.5">
          {brands.map((b) => (
            <label key={b.slug} className="flex cursor-pointer items-center gap-2.5 text-xs">
              <Checkbox checked={f.brands.includes(b.slug)} onCheckedChange={() => go({ brands: toggle(f.brands, b.slug) })} />{b.name}
            </label>
          ))}
        </div>
      </div>
      {bounds.max > bounds.min && (
        <div>
          <p className={h}>Price Range</p>
          <Slider min={bounds.min} max={bounds.max} step={50} value={range} onValueChange={(v) => setRange([v[0], v[1]])}
            onValueCommit={(v) => go({ min: v[0] <= bounds.min ? null : v[0], max: v[1] >= bounds.max ? null : v[1] })} />
          <div className="mt-3 flex justify-between text-xs text-brand-muted"><span>{taka(range[0])}</span><span>{taka(range[1])}</span></div>
        </div>
      )}
      <div>
        <p className={h}>Frame Material</p>
        <div className="space-y-2.5">
          {MATERIALS.map((m) => (
            <label key={m} className="flex cursor-pointer items-center gap-2.5 text-xs">
              <Checkbox checked={f.materials.includes(m)} onCheckedChange={() => go({ materials: toggle(f.materials, m) })} />
              {m === "O_MATTER" ? "O-Matter" : m === "STAINLESS_STEEL" ? "Stainless Steel" : m[0] + m.slice(1).toLowerCase()}
            </label>
          ))}
        </div>
      </div>
      {(f.brands.length > 0 || f.collection || f.min != null || f.max != null || f.materials.length > 0 || f.q) && (
        <button onClick={() => start(() => router.push("/catalog", { scroll: false }))} className="text-xs font-bold text-accent-neon underline">Clear all filters</button>
      )}
    </div>
  );
}

export function CatalogSidebar(props: Props) {
  return <aside className="sticky top-28 hidden self-start lg:block"><FilterPanel key={filtersToQuery(props.f)} {...props} /></aside>;
}

export function MobileFilters(props: Props) {
  return (
    <Sheet>
      <SheetTrigger className="flex items-center gap-2 rounded-full border border-brand-border px-4 py-2 font-mono text-xs font-bold lg:hidden">
        <SlidersHorizontal className="size-4" /> Filters
      </SheetTrigger>
      <SheetContent side="left" className="w-80 overflow-y-auto p-6">
        <SheetHeader className="p-0 pb-4"><SheetTitle className="font-mono">Filters</SheetTitle></SheetHeader>
        <FilterPanel key={filtersToQuery(props.f)} {...props} />
      </SheetContent>
    </Sheet>
  );
}

export function SortSelect({ f }: { f: CatalogFilters }) {
  const router = useRouter();
  return (
    <Select value={f.sort} onValueChange={(v) => router.push(filtersToQuery({ ...f, sort: v as Sort, page: 1 }), { scroll: false })}>
      <SelectTrigger className="w-52 rounded-full font-mono text-xs"><SelectValue /></SelectTrigger>
      <SelectContent>
        <SelectItem value="featured">Featured Collection</SelectItem>
        <SelectItem value="price-asc">Price: Low to High</SelectItem>
        <SelectItem value="price-desc">Price: High to Low</SelectItem>
        <SelectItem value="newest">Newest Additions</SelectItem>
      </SelectContent>
    </Select>
  );
}