import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckoutForm } from "@/components/store/checkout-form";
import { getProductBySlug } from "@/lib/catalog";

export const metadata: Metadata = { title: "Checkout — FRAMOOS°" };

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const buy = typeof sp.buy === "string" ? sp.buy : undefined;
  const color = typeof sp.color === "string" ? sp.color : undefined;
  const directProduct = buy ? await getProductBySlug(buy) : null;
  if (buy && !directProduct) notFound();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-3xl font-extrabold tracking-tight sm:text-4xl">CHECKOUT</h1>
      <CheckoutForm directProduct={directProduct} initialColor={color} />
    </div>
  );
}