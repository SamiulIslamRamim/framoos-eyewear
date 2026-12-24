"use client";
import { useEffect } from "react";
import { useCart } from "@/stores/cart";
import { useWishlist } from "@/stores/wishlist";
import { useUnit } from "@/stores/unit";

export function StoreHydrator() {
  useEffect(() => {
    useCart.persist.rehydrate();
    useWishlist.persist.rehydrate();
    useUnit.persist.rehydrate();
  }, []);
  return null;
}