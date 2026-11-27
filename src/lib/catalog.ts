import { prisma } from "./prisma";
import type { Prisma } from "@/generated/prisma/client";
import type { CatalogFilters } from "./catalog-url";

export const PAGE_SIZE = 12;
const include = { brand: true, variants: { orderBy: { position: "asc" as const } } };
type Row = Prisma.ProductGetPayload<{ include: typeof include }>;

export type ProductCardData = {
  id: string; slug: string; title: string; brand: string; description: string;
  price: number; originalPrice: number | null; stockQty: number; inStock: boolean;
  badges: string[]; stamp: string; fit: string; material: string; lensCoating: string;
  weight: string; faceMatch: string; lensWidth: number; bridge: number; temple: number;
  rating: number; ratingCount: number; isHomeTryOn: boolean;
  variants: { colorName: string; hex: string; imageUrl: string }[];
};

export function toCard(p: Row): ProductCardData {
  const badges = [
    p.isNew && "NEW", p.isBestSeller && "BESTSELLER", p.isPremium && "PREMIUM",
    p.frameMaterial === "TITANIUM" && "TITANIUM", p.isLimitedDrop && "LIMITED",
  ].filter(Boolean) as string[];
  return {
    id: p.id, slug: p.slug, title: p.title, brand: p.brand.name, description: p.description,
    price: p.price, originalPrice: p.originalPrice, stockQty: p.stockQty, inStock: p.inStock && p.stockQty > 0,
    badges: badges.slice(0, 3), stamp: p.stamp, fit: p.fit,
    material: p.materialNote || p.frameMaterial.replace("_", " "), lensCoating: p.lensCoating,
    weight: p.weight, faceMatch: p.faceMatch, lensWidth: p.lensWidth, bridge: p.bridge, temple: p.temple,
    rating: p.ratingAvg, ratingCount: p.ratingCount, isHomeTryOn: p.isHomeTryOn,
    variants: p.variants.map((v) => ({ colorName: v.colorName, hex: v.hex, imageUrl: v.imageUrl })),
  };
}

function buildWhere(f: CatalogFilters): Prisma.ProductWhereInput {
  const and: Prisma.ProductWhereInput[] = [{ isPublished: true }];
  if (f.q) and.push({ OR: [
    { title: { contains: f.q, mode: "insensitive" } },
    { sku: { contains: f.q, mode: "insensitive" } },
    { brand: { name: { contains: f.q, mode: "insensitive" } } },
  ] });
  if (f.brands.length) and.push({ brand: { slug: { in: f.brands } } });
  if (f.collection === "new") and.push({ isNew: true });
  if (f.collection === "best") and.push({ isBestSeller: true });
  if (f.collection === "limited") and.push({ isLimitedDrop: true });
  if (f.min != null) and.push({ price: { gte: f.min } });
  if (f.max != null) and.push({ price: { lte: f.max } });
  if (f.materials.length) and.push({ frameMaterial: { in: f.materials } });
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
  const [brands, agg] = await Promise.all([
    prisma.brand.findMany({ orderBy: { name: "asc" }, select: { name: true, slug: true } }),
    prisma.product.aggregate({ where: { isPublished: true }, _min: { price: true }, _max: { price: true } }),
  ]);
  return { brands, bounds: { min: agg._min.price ?? 0, max: agg._max.price ?? 0 } };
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
const EMPTY: CatalogFilters = { q: "", brands: [], collection: null, min: null, max: null, materials: [], sort: "featured", page: 1 };

export type ProductDetail = ProductCardData & {
  sku: string; lensHeight: number; frameWidth: number; hinge: string; gender: string; images: string[];
};

export async function getProductBySlug(slug: string): Promise<ProductDetail | null> {
  const p = await prisma.product.findFirst({
    where: { slug, isPublished: true },
    include: { brand: true, variants: { orderBy: { position: "asc" } }, images: { orderBy: { position: "asc" } } },
  });
  if (!p) return null;
  return {
    ...toCard(p), sku: p.sku, lensHeight: p.lensHeight, frameWidth: p.frameWidth,
    hinge: p.hinge, gender: p.gender, images: p.images.map((i) => i.url),
  };
}

export async function getRelated(id: string, brandName: string) {
  const rows = await prisma.product.findMany({
    where: { isPublished: true, id: { not: id } }, include, orderBy: ORDER.featured, take: 24,
  });
  rows.sort((a, b) => Number(b.brand.name === brandName) - Number(a.brand.name === brandName));
  return rows.slice(0, 8).map(toCard);
}

export async function getLensOptions() {
  const out: Record<string, Record<string, number>> = {};
  for (const r of await prisma.lensOption.findMany()) (out[r.type] ??= {})[r.power] = r.price;
  return out;
}