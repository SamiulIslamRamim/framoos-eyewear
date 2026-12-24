import { toast } from "sonner";
import type { ProductCardData } from "./catalog";
import { useCart } from "@/stores/cart";
import { useWishlist, type MiniProduct } from "@/stores/wishlist";

export const mini = (p: ProductCardData, vi = 0): MiniProduct => ({
  id: p.id, slug: p.slug, title: p.title, brand: p.brand, price: p.price,
  image: p.variants[vi]?.imageUrl ?? p.variants[0]?.imageUrl ?? "",
});

export function addToBag(p: ProductCardData, vi = 0) {
  if (!p.inStock) return toast.error("This frame is sold out");
  const v = p.variants[vi] ?? p.variants[0];
  if (!v) return toast.error("Please select a color");
  if (v.inStock === false) return toast.error("This color is not available");
  useCart.getState().add({ productId: p.id, slug: p.slug, title: p.title, brand: p.brand, image: v.imageUrl, colorName: v.colorName, price: p.price, freeDelivery: (p as { freeDelivery?: boolean }).freeDelivery ?? false });
  toast.success(`${p.title} (${v.colorName}) added to bag`);
}

export function toggleWish(p: ProductCardData) {
  const on = useWishlist.getState().toggle(mini(p));
  toast(on ? "Saved to favorites" : "Removed from favorites");
}