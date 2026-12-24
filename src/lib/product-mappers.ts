import type { Prisma } from "@/generated/prisma/client";
import type { ProductInput } from "./validators/product";
import { frameWidthCalc, suggestFit, templeStamp } from "./fit";

export type ProductFull = Prisma.ProductGetPayload<{ include: { brand: true; materials: true; variants: true; images: true } }>;

export function productToInput(p: ProductFull): ProductInput {
  const suggested = suggestFit({ lensWidth: p.lensWidth, bridge: p.bridge, temple: p.temple });
  const fit = (p.fit as ProductInput["measurements"]["fit"]) || suggested;
  const fitMode = fit === suggested ? "AUTO" : "MANUAL";
  return {
    title: p.title, brand: p.brand.name, sku: p.sku, price: p.price, originalPrice: p.originalPrice,
    description: p.description, stockQty: p.stockQty,
    flags: {
      isNew: p.isNew, isBestSeller: p.isBestSeller, isPremium: p.isPremium, isFeatured: p.isFeatured,
      isLimitedDrop: p.isLimitedDrop, inStock: p.inStock, isPublished: p.isPublished, freeDelivery: (p as { freeDelivery?: boolean }).freeDelivery ?? false,
    },
    variants: [...p.variants].sort((a, b) => a.position - b.position).map((v) => ({
      colorName: v.colorName, hex: v.hex, imageUrl: v.imageUrl, imageFileId: v.imageFileId, inStock: v.inStock ?? true,
    })),
    images: [...p.images].sort((a, b) => a.position - b.position).map((i) => ({ url: i.url, fileId: i.fileId })),
    measurements: {
      lensWidth: p.lensWidth,
      bridge: p.bridge,
      temple: p.temple,
      frameWidth: p.frameWidth || frameWidthCalc(p.lensWidth, p.bridge),
      fit,
      fitMode,
    },
    materials: {
      materialSlugs: p.materials.map((m) => m.slug),
      note: p.materialNote, lensCoating: p.lensCoating, hinge: p.hinge,
      weight: p.weight, gender: p.gender, faceMatch: p.faceMatch,
    },
  };
}

/** Spec section 5 payload */
export function toPayload(i: ProductInput, id = "optx-new") {
  const m = i.measurements;
  const fit = m.fitMode === "MANUAL" ? m.fit : suggestFit(m);
  return {
    id, title: i.title, brand: i.brand, sku: i.sku, price: i.price,
    originalPrice: i.originalPrice, currency: "BDT", description: i.description,
    badges: {
      isNew: i.flags.isNew, isBestSeller: i.flags.isBestSeller,
      isPremium: i.flags.isPremium,
    },
    measurements: { lensWidth: m.lensWidth, bridge: m.bridge, temple: m.temple, frameWidth: frameWidthCalc(m.lensWidth, m.bridge), fit, stamp: templeStamp(m.lensWidth, m.bridge, m.temple) },
    materials: { frame: i.materials.note, lens: i.materials.lensCoating, weight: i.materials.weight, hinge: i.materials.hinge, tags: i.materials.materialSlugs },
    variants: i.variants.map((v) => ({ colorName: v.colorName, hex: v.hex, imageUrl: v.imageUrl })),
  };
}