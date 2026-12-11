export const SORTS = ["featured", "price-asc", "price-desc", "newest"] as const;
export type Sort = (typeof SORTS)[number];
export const COLLECTIONS = ["new", "best", "limited"] as const;
export type Collection = (typeof COLLECTIONS)[number];
export const GENDERS = ["men", "women"] as const;
export type GenderFilter = (typeof GENDERS)[number];

export type CatalogFilters = {
  q: string; brands: string[]; collection: Collection | null;
  min: number | null; max: number | null; materials: string[]; genders: GenderFilter[]; sort: Sort; page: number;
};

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const list = (v: string | string[] | undefined) => one(v)?.split(",").map((s) => s.trim()).filter(Boolean) ?? [];
const num = (v: string | string[] | undefined) => {
  const s = one(v);
  const n = Number(s);
  return s && Number.isFinite(n) ? n : null;
};

export function parseFilters(sp: SP): CatalogFilters {
  const c = one(sp.collection), s = one(sp.sort);
  const genders = list(sp.gender).filter((g): g is GenderFilter => (GENDERS as readonly string[]).includes(g));
  return {
    q: (one(sp.q) ?? "").slice(0, 80),
    brands: list(sp.brand),
    collection: (COLLECTIONS as readonly string[]).includes(c ?? "") ? (c as Collection) : null,
    min: num(sp.min), max: num(sp.max),
    materials: list(sp.material),
    genders,
    sort: (SORTS as readonly string[]).includes(s ?? "") ? (s as Sort) : "featured",
    page: Math.max(1, Math.floor(num(sp.page) ?? 1)),
  };
}

export function filtersToQuery(f: CatalogFilters) {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.brands.length) p.set("brand", f.brands.join(","));
  if (f.collection) p.set("collection", f.collection);
  if (f.min != null) p.set("min", String(f.min));
  if (f.max != null) p.set("max", String(f.max));
  if (f.materials.length) p.set("material", f.materials.join(","));
  if (f.genders.length) p.set("gender", f.genders.join(","));
  if (f.sort !== "featured") p.set("sort", f.sort);
  if (f.page > 1) p.set("page", String(f.page));
  const s = p.toString();
  return s ? `/catalog?${s}` : "/catalog";
}