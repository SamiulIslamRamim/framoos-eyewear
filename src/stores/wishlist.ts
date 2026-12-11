import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type MiniProduct = { id: string; slug: string; title: string; brand: string; price: number; image: string };
type S = { items: MiniProduct[]; toggle: (p: MiniProduct) => boolean; remove: (id: string) => void };

export const useWishlist = create<S>()(persist((set, get) => ({
  items: [],
  toggle: (p) => {
    const has = get().items.some((i) => i.id === p.id);
    set({ items: has ? get().items.filter((i) => i.id !== p.id) : [...get().items, p] });
    return !has;
  },
  remove: (id) => set({ items: get().items.filter((i) => i.id !== id) }),
}), { name: "FRAMOOS-wishlist", storage: createJSONStorage(() => localStorage), skipHydration: true }));