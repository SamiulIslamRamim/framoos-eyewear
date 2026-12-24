import { z } from "zod";

const mm = z.coerce.number().int().min(1).max(250);

export const productSchema = z.object({
  title: z.string().trim().min(2).max(120),
  brand: z.string().trim().min(1),
  sku: z.string().trim().min(2).max(40),
  price: z.coerce.number().int().min(0),
  originalPrice: z.coerce.number().int().min(0).nullable().default(null),
  description: z.string().max(2000).default(""),
  stockQty: z.coerce.number().int().min(0).default(0),
  flags: z.object({
    isNew: z.boolean(), isBestSeller: z.boolean(), isPremium: z.boolean(), isFeatured: z.boolean(),
    isLimitedDrop: z.boolean(), inStock: z.boolean(), isPublished: z.boolean(), freeDelivery: z.boolean().default(false),
  }),
  variants: z
    .array(z.object({
      colorName: z.string().trim().min(1).max(60),
      hex: z.string().regex(/^#[0-9a-fA-F]{6}$/),
      imageUrl: z.string().url().or(z.literal("")),
      imageFileId: z.string().nullable().default(null),
      images: z.array(z.object({ url: z.string().url(), fileId: z.string().nullable().default(null) })).max(10).default([]),
      inStock: z.boolean().default(true),
    }))
    .min(1).max(12),
  images: z.array(z.object({ url: z.string().url(), fileId: z.string().nullable().default(null) })).max(10).default([]),
  measurements: z.object({
    lensWidth: mm,
    bridge: mm,
    temple: mm,
    frameWidth: mm,
    fit: z.enum(["SMALL FIT", "MEDIUM FIT", "LARGE FIT"]).default("MEDIUM FIT"),
    fitMode: z.enum(["AUTO", "MANUAL"]).default("AUTO"),
  }),
  materials: z.object({
    materialSlugs: z.array(z.string().trim().min(1)).default([]),
    note: z.string().max(120).default(""),
    lensCoating: z.string().max(120).default("Demo plastic glass"),
    hinge: z.string().max(60).default(""),
    weight: z.string().max(20).default(""),
    gender: z.enum(["UNISEX", "MEN", "WOMEN"]).default("UNISEX"),
    faceMatch: z.string().max(80).default(""),
  }),
});

export type ProductInput = z.infer<typeof productSchema>;