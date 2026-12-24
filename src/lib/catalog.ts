import { prisma } from "./prisma";
import type { Prisma } from "@/generated/prisma/client";
import type { CatalogFilters } from "./catalog-url";

export const PAGE_SIZE = 12;
const include = {
  brand: true,
  materials: { where: { active: true }, orderBy: { name: "asc" as const } },
  variants: { orderBy: { position: "asc" as const }, include: { images: { orderBy: { position: "asc" as const } } } },
};
type Row = Prisma.ProductGetPayload<{ include: typeof include }>;

export type ProductCardData = {
  id: string; slug: string; title: string; brand: string; description: string;
  price: number; originalPrice: number | null; stockQty: number; inStock: boolean;
  freeDelivery: boolean;
  badges: string[]; stamp: string; fit: string; material: string; lensCoating: string;
  weight: string; faceMatch: string; lensWidth: number; bridge: number; temple: number;
  rating: number; ratingCount: number;
  variants: { colorName: string; hex: string; imageUrl: string; inStock: boolean; images: string[] }[];
};

export function toCard(p: Row): ProductCardData {
  const materialNames = p.materials.map((m) => m.name);
  const badges = [
    p.isNew && "NEW", p.isBestSeller && "BESTSELLER", p.isPremium && "PREMIUM",
    materialNames.some((n) => n.toLowerCase() === "titanium") && "TITANIUM", p.isLimitedDrop && "LIMITED",
    (p as { freeDelivery?: boolean }).freeDelivery && "FREE DELIVERY",
  ].filter(Boolean) as string[];
  return {
    id: p.id, slug: p.slug, title: p.title, brand: p.brand.name, description: p.description,
    price: p.price, originalPrice: p.originalPrice, stockQty: p.stockQty, inStock: p.inStock && p.stockQty > 0,
    freeDelivery: (p as { freeDelivery?: boolean }).freeDelivery ?? false,
    badges: badges.slice(0, 3), stamp: p.stamp, fit: p.fit,
    material: p.materialNote || materialNames.join(" & ") || "—", lensCoating: p.lensCoating,
    weight: p.weight, faceMatch: p.faceMatch, lensWidth: p.lensWidth, bridge: p.bridge, temple: p.temple,
    rating: p.ratingAvg, ratingCount: p.ratingCount,
    variants: p.variants.map((v: any) => {
      const imgs = [...(v.images ?? [])].sort((a: any, b: any) => (a.position ?? 0) - (b.position ?? 0)).map((i: any) => i.url).filter(Boolean);
      const all = imgs.length ? imgs : (v.imageUrl ? [v.imageUrl] : []);
      return { colorName: v.colorName, hex: v.hex, imageUrl: all[0] ?? v.imageUrl ?? "", inStock: (v as { inStock?: boolean }).inStock ?? true, images: all };
    }),
  };
}

function buildWhere(f: CatalogFilters): Prisma.ProductWhereInput {
  const and: Prisma.ProductWhereInput[] = [{ isPublished: true }];
  if (f.q) and.push({ OR: [
    { title: { contains: f.q, mode: "insensitive" } },
    { sku: { contains: f.q, mode: "insensitive" } },
    { brand: { name: { contains: f.q, mode: "insensitive" } } },
  ] });
  if (f.brands.length) and.push({ brand: { slug: { in: f.brands }, active: true } });
  if (f.collection === "new") and.push({ isNew: true });
  if (f.collection === "best") and.push({ isBestSeller: true });
  if (f.collection === "limited") and.push({ isLimitedDrop: true });
  if (f.min != null) and.push({ price: { gte: f.min } });
  if (f.max != null) and.push({ price: { lte: f.max } });
  if (f.materials.length) and.push({ materials: { some: { slug: { in: f.materials }, active: true } } });
  if (f.genders.length) {
    const wanted = new Set<"MEN" | "WOMEN" | "UNISEX">(["UNISEX"]);
    if (f.genders.includes("men")) wanted.add("MEN");
    if (f.genders.includes("women")) wanted.add("WOMEN");
    and.push({ gender: { in: [...wanted] } });
  }
  return { AND: and };
}

const ORDER: Record<CatalogFilters["sort"], Prisma.ProductOrderByWithRelationInput[]> = {
  featured: [{ isFeatured: "desc" }, { isBestSeller: "desc" }, { createdAt: "desc" }],
  "price-asc": [{ price: "asc" }],
  "price-desc": [{ price: "desc" }],
  newest: [{ createdAt: "desc" }],
};

export async function getCatalog(f: CatalogFilters) {
  const where = buildWhere(f);
  const [total, rows] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({ where, include, orderBy: ORDER[f.sort], skip: (f.page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
  ]);
  return { items: rows.map(toCard), total, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export async function getFacets() {
  const [brands, materials, agg] = await Promise.all([
    prisma.brand.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { name: true, slug: true } }),
    prisma.material.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { name: true, slug: true } }),
    prisma.product.aggregate({ where: { isPublished: true }, _min: { price: true }, _max: { price: true } }),
  ]);
  return { brands, materials, bounds: { min: agg._min.price ?? 0, max: agg._max.price ?? 0 } };
}

export async function getHomeData() {
  const base = { isPublished: true, inStock: true };
  let spot = await prisma.product.findMany({ where: { ...base, isFeatured: true }, include, orderBy: { createdAt: "desc" }, take: 3 });
  if (!spot.length) spot = await prisma.product.findMany({ where: { ...base, isBestSeller: true }, include, orderBy: { createdAt: "desc" }, take: 3 });
  const grid = await prisma.product.findMany({ where: { isPublished: true }, include, orderBy: ORDER.featured, take: 12 });
  return { spotlight: spot.map(toCard), grid: grid.map(toCard) };
}

export async function searchCards(q: string) {
  const rows = await prisma.product.findMany({ where: buildWhere({ ...EMPTY, q }), include, orderBy: ORDER.featured, take: 6 });
  return rows.map(toCard);
}
const EMPTY: CatalogFilters = { q: "", brands: [], collection: null, min: null, max: null, materials: [], genders: [], sort: "featured", page: 1 };

export type ProductDetail = ProductCardData & {
  sku: string; frameWidth: number; hinge: string; gender: string; images: string[]; freeDelivery: boolean;
};

export async function getProductBySlug(slug: string): Promise<ProductDetail | null> {
  const p = await prisma.product.findFirst({
    where: { slug, isPublished: true },
    include: { brand: true, materials: { where: { active: true }, orderBy: { name: "asc" } }, variants: { orderBy: { position: "asc" }, include: { images: { orderBy: { position: "asc" } } } }, images: { orderBy: { position: "asc" } } },
  });
  if (!p) return null;
  return {
    ...toCard(p), sku: p.sku, frameWidth: p.frameWidth,
    hinge: p.hinge, gender: p.gender, images: p.images.map((i) => i.url),
    freeDelivery: (p as { freeDelivery?: boolean }).freeDelivery ?? false,
  };
}

export async function getRelated(id: string, brandName: string) {
  const rows = await prisma.product.findMany({
    where: { isPublished: true, id: { not: id } }, include, orderBy: ORDER.featured, take: 24,
  });
  rows.sort((a, b) => Number(b.brand.name === brandName) - Number(a.brand.name === brandName));
  return rows.slice(0, 8).map(toCard);
}

// Lens price reference removed.