import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { SITE } from "@/lib/config";
import type { MiniProduct } from "./wishlist";

type S = { items: MiniProduct[]; toggle: (p: MiniProduct) => "added" | "removed" | "full"; remove: (id: string) => void; clear: () => void };

export const useTray = create<S>()(persist((set, get) => ({
  items: [],
  toggle: (p) => {
    const items = get().items;
    if (items.some((i) => i.id === p.id)) { set({ items: items.filter((i) => i.id !== p.id) }); return "removed"; }
    if (items.length >= SITE.tryOnMax) return "full";
    set({ items: [...items, p] });
    return "added";
  },
  remove: (id) => set({ items: get().items.filter((i) => i.id !== id) }),
  clear: () => set({ items: [] }),
}), { name: "optix-tray", storage: createJSONStorage(() => localStorage), skipHydration: true }));