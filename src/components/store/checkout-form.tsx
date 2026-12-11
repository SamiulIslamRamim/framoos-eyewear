"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { Banknote, Truck } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { SITE } from "@/lib/config";
import { taka } from "@/lib/format";
import { img } from "@/lib/img";
import { deliveryFee, ZONES, type Zone } from "@/lib/pricing";
import { cartSubtotal, lineTotal, useCart } from "@/stores/cart";
import type { ProductDetail } from "@/lib/catalog";

const input = "w-full rounded-2xl border border-brand-border bg-white px-4 py-3 text-sm outline-none focus:border-brand-dark";

const subscribeCartHydration = (onStoreChange: () => void) => useCart.persist.onFinishHydration(onStoreChange);
const getCartHydrated = () => useCart.persist.hasHydrated();
const getCartHydratedServer = () => false;

type Props = {
  directProduct?: ProductDetail | null;
  initialColor?: string;
};

export function CheckoutForm({ directProduct = null, initialColor }: Props) {
  const router = useRouter();
  const { items, clear } = useCart();
  const ready = useSyncExternalStore(subscribeCartHydration, getCartHydrated, getCartHydratedServer);
  const [zone, setZone] = useState<Zone>("DHAKA");
  const [loading, setLoading] = useState(false);

  const directInitial = useMemo(() => {
    if (!directProduct) return "";
    const match = directProduct.variants.find((v) => v.colorName === initialColor && v.inStock !== false);
    if (match) return match.colorName;
    const first = directProduct.variants.find((v) => v.inStock !== false) ?? directProduct.variants[0];
    return first?.colorName ?? "";
  }, [directProduct, initialColor]);

  const [selectedColor, setSelectedColor] = useState(directInitial);

  const directVariant = directProduct?.variants.find((v) => v.colorName === selectedColor) ?? directProduct?.variants[0] ?? null;
  const directUnavailable = !!directProduct && (!directProduct.inStock || directVariant?.inStock === false || !selectedColor);

  const orderItems = directProduct
    ? (directVariant ? [{ productId: directProduct.id, colorName: directVariant.colorName, qty: 1 }] : [])
    : items.map((i) => ({ productId: i.productId, colorName: i.colorName, qty: i.qty }));

  const subtotal = directProduct ? (directProduct.price ?? 0) : cartSubtotal(items);
  const fee = deliveryFee(zone, subtotal);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (directProduct) {
      if (!selectedColor) return toast.error("Please select a color.");
      if (directUnavailable) return toast.error("This color is not available.");
    }
    if (!orderItems.length) return toast.error("Your bag is empty.");

    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: f.name, phone: f.phone, email: f.email, zone, address: f.address, area: f.area, note: f.note,
          items: orderItems,
        }),
      });
      const j = await res.json().catch(() => null);
      if (!res.ok || !j?.orderNo) {
        toast.error(j?.error ?? "Could not place your order.");
        return;
      }
      if (!directProduct) clear();
      router.push(`/order/success?no=${encodeURIComponent(j.orderNo)}`);
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (!directProduct && !ready) return <div className="h-64 animate-pulse rounded-3xl bg-brand-gray" />;
  if (!directProduct && !items.length)
    return (
      <div className="rounded-3xl border border-dashed border-brand-border py-20 text-center font-mono text-sm text-brand-muted">
        Your bag is empty. <Link href="/catalog" className="font-bold text-brand-dark underline">Browse frames</Link>
      </div>
    );

  return (
    <form onSubmit={onSubmit} className="grid gap-10 lg:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        {directProduct && (
          <div className="rounded-3xl border border-brand-border bg-brand-offwhite p-5">
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-brand-muted">Buying now</p>
            <div className="mt-4 flex gap-4">
              <img src={img((directVariant?.imageUrl || directProduct.variants[0]?.imageUrl || ""), 220)} alt="" className="size-24 rounded-2xl border border-brand-border bg-white object-contain" />
              <div className="min-w-0 flex-1">
                <p className="text-lg font-extrabold">{directProduct.title}</p>
                <p className="font-mono text-xs text-brand-muted">{directProduct.brand} · {taka(directProduct.price)}</p>
                <div className="mt-4 space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider">Choose color <span className="text-red-500">*</span></p>
                  <div className="flex flex-wrap items-center gap-3">
                    {directProduct.variants.map((v) => {
                      const unavailable = !directProduct.inStock || v.inStock === false;
                      const selected = selectedColor === v.colorName;
                      return (
                        <button
                          key={v.colorName}
                          type="button"
                          disabled={unavailable}
                          onClick={() => setSelectedColor(v.colorName)}
                          title={unavailable ? `${v.colorName} (Unavailable)` : v.colorName}
                          className={cn(
                            "relative size-10 rounded-full border border-brand-border transition",
                            selected && "ring-2 ring-brand-dark ring-offset-2",
                            unavailable && "cursor-not-allowed opacity-35"
                          )}
                          style={{ background: v.hex }}
                          aria-label={v.colorName}
                        >
                          {unavailable && <span className="pointer-events-none absolute inset-x-1 top-1/2 h-px -translate-y-1/2 rotate-45 bg-brand-dark/70" />}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-xs text-brand-muted">
                    {selectedColor ? <>Selected: <span className="font-semibold text-brand-dark">{selectedColor}</span></> : "Select a color to continue."}
                    {" "}<span className="text-[11px]">(Faded colors are unavailable)</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-xs font-bold uppercase">Full Name *
            <input name="name" required autoComplete="name" className={cn(input, "font-normal normal-case")} /></label>
          <label className="space-y-1.5 text-xs font-bold uppercase">Mobile Number *
            <input name="phone" required type="tel" autoComplete="tel" placeholder="01XXXXXXXXX" className={cn(input, "font-normal normal-case")} /></label>
        </div>
        <label className="block space-y-1.5 text-xs font-bold uppercase">Email <span className="font-normal normal-case text-brand-muted">(optional)</span>
          <input name="email" type="email" autoComplete="email" className={cn(input, "font-normal normal-case")} /></label>

        <div className="space-y-2">
          <p className="text-xs font-bold uppercase">Delivery Area *</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {ZONES.map((z) => (
              <button type="button" key={z.key} onClick={() => setZone(z.key)}
                className={cn("flex items-center justify-between rounded-2xl border-2 px-4 py-3 text-sm font-bold transition", zone === z.key ? "border-brand-dark bg-brand-offwhite" : "border-brand-border hover:border-brand-muted")}>
                {z.label}<span className="font-mono text-xs text-brand-muted">{taka(SITE.deliveryFee[z.key])}</span>
              </button>
            ))}
          </div>
        </div>

        <label className="block space-y-1.5 text-xs font-bold uppercase">Full Address *
          <textarea name="address" required rows={3} autoComplete="street-address" placeholder="House, road, block..." className={cn(input, "font-normal normal-case")} /></label>
        <label className="block space-y-1.5 text-xs font-bold uppercase">Area / Thana / District *
          <input name="area" required placeholder="e.g. Dhanmondi, Dhaka" className={cn(input, "font-normal normal-case")} /></label>
        <label className="block space-y-1.5 text-xs font-bold uppercase">Order Note <span className="font-normal normal-case text-brand-muted">(optional)</span>
          <input name="note" maxLength={300} className={cn(input, "font-normal normal-case")} /></label>
      </div>

      <aside className="h-fit space-y-5 rounded-3xl border border-brand-border bg-brand-offwhite p-6 lg:sticky lg:top-28">
        <h2 className="font-mono text-sm font-extrabold uppercase">Order Summary</h2>
        <div className="max-h-72 space-y-3 overflow-y-auto">
          {directProduct ? (
            <div className="flex gap-3 text-xs">
              <img src={img((directVariant?.imageUrl || directProduct.variants[0]?.imageUrl || ""), 120)} alt="" className="size-14 rounded-xl border border-brand-border bg-white object-contain" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{directProduct.title}</p>
                <p className="text-brand-muted">{selectedColor || "No color selected"} · 1</p>
              </div>
              <span className="font-mono font-bold">{taka(directProduct.price)}</span>
            </div>
          ) : (
            items.map((i) => (
              <div key={i.key} className="flex gap-3 text-xs">
                <img src={img(i.image, 120)} alt="" className="size-14 rounded-xl border border-brand-border bg-white object-contain" />
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{i.title}</p><p className="text-brand-muted">{i.colorName} · {i.qty}</p></div>
                <span className="font-mono font-bold">{taka(lineTotal(i))}</span>
              </div>
            ))
          )}
        </div>
        <div className="space-y-2 border-t border-brand-border pt-4 font-mono text-sm">
          <div className="flex justify-between"><span>Subtotal</span><span>{taka(subtotal)}</span></div>
          <div className="flex justify-between"><span>Delivery</span><span>{fee === 0 ? "FREE" : taka(fee)}</span></div>
          <div className="flex justify-between border-t border-brand-border pt-2 text-base font-extrabold"><span>Total</span><span>{taka(subtotal + fee)}</span></div>
        </div>
        <div className="space-y-1.5 rounded-2xl border border-brand-border bg-white p-3 text-[11px] text-brand-muted">
          <p className="flex items-center gap-2 font-bold text-brand-dark"><Banknote className="size-4" /> Cash on Delivery</p>
          <p className="flex items-center gap-2"><Truck className="size-4" /> Pay when your frames arrive.</p>
        </div>
        <button disabled={loading || (directProduct ? directUnavailable : items.length === 0)} className="w-full rounded-full bg-brand-dark py-4 font-mono text-xs font-bold uppercase tracking-wider text-white transition hover:bg-black disabled:opacity-60">
          {loading ? "Placing order..." : `Place Order — ${taka(subtotal + fee)}`}
        </button>
        <p className="text-center text-[10px] text-brand-muted">Final price is confirmed from our catalog when you place the order.</p>
      </aside>
    </form>
  );
}
