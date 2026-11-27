// format.ts
export const taka = (n: number) => `৳${n.toLocaleString("en-BD")}`;
export const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");