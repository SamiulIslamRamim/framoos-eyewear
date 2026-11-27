"use client";
import { useEffect } from "react";
import { useCart } from "@/stores/cart";
import { useTray } from "@/stores/tray";
import { useWishlist } from "@/stores/wishlist";

export function StoreHydrator() {
  useEffect(() => {
    useCart.persist.rehydrate();
    useTray.persist.rehydrate();
    useWishlist.persist.rehydrate();
  }, []);
  return null;
}