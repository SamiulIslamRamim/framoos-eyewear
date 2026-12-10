import { SITE } from "./config";

export type Zone = "DHAKA" | "OUTSIDE";
export const ZONES: { key: Zone; label: string }[] = [
  { key: "DHAKA", label: "Inside Dhaka" },
  { key: "OUTSIDE", label: "Outside Dhaka" },
];
export const deliveryFee = (zone: Zone, subtotal: number) =>
  subtotal >= SITE.freeShippingThreshold ? 0 : SITE.deliveryFee[zone];