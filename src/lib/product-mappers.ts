import type { Prisma } from "@/generated/prisma/client";
import type { ProductInput } from "./validators/product";
import { frameFit, templeStamp } from "./fit";

export type ProductFull = Prisma.ProductGetPayload<{ include: { brand: true; variants: true; images: true } }>;

export function productToInput(p: ProductFull): ProductInput {
  return {
    title: p.title, brand: p.brand.name, sku: p.sku, price: p.price, originalPrice: p.originalPrice,
    description: p.description, stockQty: p.stockQty,
    flags: {
      isNew: p.isNew, isBestSeller: p.isBestSeller, isPremium: p.isPremium, isFeatured: p.isFeatured,
      isLimitedDrop: p.isLimitedDrop, isHomeTryOn: p.isHomeTryOn, inStock: p.inStock, isPublished: p.isPublished,
    },
    variants: [...p.variants].sort((a, b) => a.position - b.position).map((v) => ({
      colorName: v.colorName, hex: v.hex, imageUrl: v.imageUrl, imageFileId: v.imageFileId,
    })),
    images: [...p.images].sort((a, b) => a.position - b.position).map((i) => ({ url: i.url, fileId: i.fileId })),
    measurements: {
      lensWidth: p.lensWidth, lensHeight: p.lensHeight, bridge: p.bridge, temple: p.temple, frameWidth: p.frameWidth,
    },
    materials: {
      frameMaterial: p.frameMaterial, note: p.materialNote, lensCoating: p.lensCoating, hinge: p.hinge,
      weight: p.weight, gender: p.gender, faceMatch: p.faceMatch,
    },
  };
}

/** Spec section 5 payload */
export function toPayload(i: ProductInput, id = "optx-new") {
  const m = i.measurements;
  return {
    id, title: i.title, brand: i.brand, sku: i.sku, price: i.price,
    originalPrice: i.originalPrice, currency: "BDT", description: i.description,
    badges: {
      isNew: i.flags.isNew, isBestSeller: i.flags.isBestSeller,
      isPremium: i.flags.isPremium, isHomeTryOn: i.flags.isHomeTryOn,
    },
    measurements: { ...m, fit: frameFit(m.frameWidth), stamp: templeStamp(m.lensWidth, m.bridge, m.temple) },
    materials: { frame: i.materials.note, lens: i.materials.lensCoating, weight: i.materials.weight, hinge: i.materials.hinge },
    variants: i.variants.map((v) => ({ colorName: v.colorName, hex: v.hex, imageUrl: v.imageUrl })),
  };
}