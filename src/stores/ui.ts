import { create } from "zustand";
import type { ProductCardData } from "@/lib/catalog";

type UI = {
  quickView: ProductCardData | null; searchOpen: boolean; wishlistOpen: boolean; cartOpen: boolean; trayOpen: boolean;
  set: (p: Partial<Omit<UI, "set">>) => void;
};
export const useUI = create<UI>((set) => ({
  quickView: null, searchOpen: false, wishlistOpen: false, cartOpen: false, trayOpen: false,
  set: (p) => set(p),
}));