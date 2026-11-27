import { toast } from "sonner";
import { SITE } from "./config";
import type { ProductCardData } from "./catalog";
import { useCart } from "@/stores/cart";
import { useTray } from "@/stores/tray";
import { useWishlist, type MiniProduct } from "@/stores/wishlist";

export const mini = (p: ProductCardData, vi = 0): MiniProduct => ({
  id: p.id, slug: p.slug, title: p.title, brand: p.brand, price: p.price,
  image: p.variants[vi]?.imageUrl ?? p.variants[0]?.imageUrl ?? "",
});

export function addToBag(p: ProductCardData, vi = 0) {
  if (!p.inStock) return toast.error("This frame is sold out");
  const v = p.variants[vi] ?? p.variants[0];
  useCart.getState().add({ productId: p.id, slug: p.slug, title: p.title, brand: p.brand, image: v.imageUrl, colorName: v.colorName, price: p.price });
  toast.success(`${p.title} added to bag`);
}

export function toggleTray(p: ProductCardData) {
  const r = useTray.getState().toggle(mini(p));
  if (r === "full") toast.warning(`Home Try-On is limited to ${SITE.tryOnMax} frames`);
  else toast.success(r === "added" ? "Added to Try-On tray" : "Removed from Try-On tray");
}

export function toggleWish(p: ProductCardData) {
  const on = useWishlist.getState().toggle(mini(p));
  toast(on ? "Saved to favorites" : "Removed from favorites");
}