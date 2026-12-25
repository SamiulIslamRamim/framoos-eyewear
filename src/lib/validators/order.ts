import { z } from "zod";
import { normalizeBdPhone } from "../phone";

const rx = z.object({
  rightSph: z.string().trim().max(12).optional(),
  rightCyl: z.string().trim().max(12).optional(),
  rightAxis: z.string().trim().max(12).optional(),
  leftSph: z.string().trim().max(12).optional(),
  leftCyl: z.string().trim().max(12).optional(),
  leftAxis: z.string().trim().max(12).optional(),
  pd: z.string().trim().max(12).optional(),
});

export const orderSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(80),
  phone: z.string().trim().refine((v) => normalizeBdPhone(v) !== null, "Enter a valid Bangladeshi mobile number"),
  whatsapp: z.string().trim().max(30).optional().or(z.literal("")),
  email: z.string().trim().email("Enter a valid email").optional().or(z.literal("")),
  zone: z.enum(["DHAKA", "OUTSIDE"]),
  address: z.string().trim().min(8, "Enter your full delivery address").max(300),
  area: z.string().trim().min(2, "Enter your area / thana").max(80),
  note: z.string().trim().max(300).optional().default(""),
  items: z.array(z.object({
    productId: z.string().min(1),
    colorName: z.string().min(1).max(60),
    qty: z.number().int().min(1).max(10),
    prescription: z.object({
      mode: z.enum(["manual", "upload"]),
      prescriptionId: z.string().optional(),
      whatsapp: z.string().trim().optional().default(""),
      ...rx.shape,
    }).optional(),
  })).min(1, "Your bag is empty").max(20),
});
export type OrderInput = z.infer<typeof orderSchema>;