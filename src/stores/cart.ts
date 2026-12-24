import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type CartItem = {
  key: string; productId: string; slug: string; title: string; brand: string; image: string;
  colorName: string; price: number; qty: number; freeDelivery?: boolean;
  lensType?: string; lensPower?: string; lensPrice?: number;
};
type NewItem = Omit<CartItem, "key" | "qty">;
type S = { items: CartItem[]; add: (i: NewItem, qty?: number) => void; setQty: (key: string, qty: number) => void; remove: (key: string) => void; clear: () => void };

export const itemKey = (i: Pick<CartItem, "productId" | "colorName" | "lensType" | "lensPower">) =>
  [i.productId, i.colorName, i.lensType ?? "", i.lensPower ?? ""].join(":");
export const lineTotal = (i: CartItem) => (i.price + (i.lensPrice ?? 0)) * i.qty;
export const cartSubtotal = (items: CartItem[]) => items.reduce((s, i) => s + lineTotal(i), 0);
const clamp = (n: number) => Math.max(1, Math.min(10, n));

export const useCart = create<S>()(persist((set) => ({
  items: [],
  add: (item, qty = 1) => set((s) => {
    const key = itemKey(item);
    const ex = s.items.find((i) => i.key === key);
    return { items: ex ? s.items.map((i) => (i.key === key ? { ...i, qty: clamp(i.qty + qty) } : i)) : [...s.items, { ...item, key, qty }] };
  }),
  setQty: (key, qty) => set((s) => ({ items: s.items.map((i) => (i.key === key ? { ...i, qty: clamp(qty) } : i)) })),
  remove: (key) => set((s) => ({ items: s.items.filter((i) => i.key !== key) })),
  clear: () => set({ items: [] }),
}), { name: "FRAMOOS-cart", storage: createJSONStorage(() => localStorage), skipHydration: true }));