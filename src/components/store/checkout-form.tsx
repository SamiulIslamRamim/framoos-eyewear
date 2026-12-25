"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { Banknote, Truck, Upload } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { SITE } from "@/lib/config";
import { taka } from "@/lib/format";
import { img } from "@/lib/img";
import { deliveryFee, ZONES, type Zone } from "@/lib/pricing";
import { cartSubtotal, useCart } from "@/stores/cart";
import type { ProductDetail } from "@/lib/catalog";

const input = "w-full rounded-2xl border border-brand-border bg-white px-4 py-3 text-sm outline-none focus:border-brand-dark";
const small = "w-full rounded-xl border border-brand-border bg-white px-3 py-2.5 text-xs outline-none focus:border-brand-dark";

const subscribeCartHydration = (onStoreChange: () => void) => useCart.persist.onFinishHydration(onStoreChange);
const getCartHydrated = () => useCart.persist.hasHydrated();
const getCartHydratedServer = () => false;

type Props = { directProduct?: ProductDetail | null; initialColor?: string };
type RxMode = "upload" | "manual";
type RxState = {
  enabled: boolean;
  mode: RxMode;
  file: File | null;
  rightSph: string; rightCyl: string; rightAxis: string;
  leftSph: string; leftCyl: string; leftAxis: string; pd: string;
};
const emptyRx = (): RxState => ({ enabled: false, mode: "manual", file: null, rightSph: "", rightCyl: "", rightAxis: "", leftSph: "", leftCyl: "", leftAxis: "", pd: "" });

async function uploadPrescription(file: File, meta: { whatsapp: string; email?: string; productId: string }) {
  const fd = new FormData();
  fd.set("mode", "upload");
  fd.set("whatsapp", meta.whatsapp);
  if (meta.email) fd.set("email", meta.email);
  fd.set("productId", meta.productId);
  fd.set("card", file);
  const res = await fetch("/api/prescriptions", { method: "POST", body: fd });
  const j = await res.json().catch(() => null);
  if (!res.ok || !j?.id) throw new Error(j?.error ?? "Prescription upload failed");
  return j.id as string;
}

export function CheckoutForm({ directProduct = null, initialColor }: Props) {
  const router = useRouter();
  const { items, clear } = useCart();
  const ready = useSyncExternalStore(subscribeCartHydration, getCartHydrated, getCartHydratedServer);
  const [zone, setZone] = useState<Zone>("DHAKA");
  const [loading, setLoading] = useState(false);
  const [contactMode, setContactMode] = useState<"whatsapp" | "email">("whatsapp");
  const [phoneValue, setPhoneValue] = useState("");
  const [contactValue, setContactValue] = useState("");

  const directInitial = useMemo(() => {
    if (!directProduct) return "";
    const match = directProduct.variants.find((v) => v.colorName === initialColor && v.inStock !== false);
    if (match) return match.colorName;
    const first = directProduct.variants.find((v) => v.inStock !== false) ?? directProduct.variants[0];
    return first?.colorName ?? "";
  }, [directProduct, initialColor]);

  const [selectedColor, setSelectedColor] = useState(directInitial);
  const [rxMap, setRxMap] = useState<Record<string, RxState>>({});

  const directVariant = directProduct?.variants.find((v) => v.colorName === selectedColor) ?? directProduct?.variants[0] ?? null;
  const directUnavailable = !!directProduct && (!directProduct.inStock || directVariant?.inStock === false || !selectedColor);

  const lineItems = directProduct
    ? (directVariant ? [{ key: `direct:${directProduct.id}:${directVariant.colorName}`, productId: directProduct.id, title: directProduct.title, colorName: directVariant.colorName, qty: 1, price: directProduct.price, image: directVariant.imageUrl, freeDelivery: directProduct.freeDelivery ?? false }] : [])
    : items.map((i) => ({ key: i.key, productId: i.productId, title: i.title, colorName: i.colorName, qty: i.qty, price: i.price + (i.lensPrice ?? 0), image: i.image, freeDelivery: i.freeDelivery ?? false }));

  const getRx = (key: string) => rxMap[key] ?? emptyRx();
  const setRx = (key: string, patch: Partial<RxState>) => setRxMap((s) => ({ ...s, [key]: { ...getRx(key), ...patch } }));

  const anyPrescription = lineItems.some((li) => getRx(li.key).enabled);
  const hasFreeDelivery = lineItems.some((li) => li.freeDelivery);
  const subtotal = directProduct ? directProduct.price : cartSubtotal(items);
  const fee = hasFreeDelivery ? 0 : deliveryFee(zone, subtotal);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (directProduct) {
      if (!selectedColor) return toast.error("Please select a color.");
      if (directUnavailable) return toast.error("This color is not available.");
    }
    if (!lineItems.length) return toast.error("Your bag is empty.");

    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const mobile = f.phone?.trim();
    if (!mobile) return toast.error("Mobile number is required.");
    const whatsapp = contactMode === "whatsapp" ? (f.whatsapp ?? "").trim() : "";
    const email = contactMode === "email" ? (f.email ?? "").trim() : "";

    // validate prescriptions
    for (const li of lineItems) {
      const rx = getRx(li.key);
      if (!rx.enabled) continue;
      if (rx.mode === "upload" && !rx.file) return toast.error(`Please upload prescription for ${li.title} (${li.colorName}).`);
      if (rx.mode === "manual") {
        const hasAny = [rx.rightSph, rx.rightCyl, rx.rightAxis, rx.leftSph, rx.leftCyl, rx.leftAxis, rx.pd].some((v) => v.trim());
        if (!hasAny) return toast.error(`Enter prescription values for ${li.title} (${li.colorName}).`);
      }
    }

    setLoading(true);
    try {
      // upload prescription files first
      const itemsPayload = [];
      for (const li of lineItems) {
        const rx = getRx(li.key);
        let prescription: Record<string, string> | undefined;
        if (rx.enabled) {
          const contactWhatsapp = (contactMode === "whatsapp" ? (f.whatsapp ?? "").trim() : "") || mobile;
          if (rx.mode === "upload" && rx.file) {
            const prescriptionId = await uploadPrescription(rx.file, { whatsapp: contactWhatsapp, email: email || undefined, productId: li.productId });
            prescription = { mode: "upload", prescriptionId, whatsapp: contactWhatsapp };
          } else {
            prescription = {
              mode: "manual", whatsapp: contactWhatsapp,
              rightSph: rx.rightSph, rightCyl: rx.rightCyl, rightAxis: rx.rightAxis,
              leftSph: rx.leftSph, leftCyl: rx.leftCyl, leftAxis: rx.leftAxis, pd: rx.pd,
            };
          }
        }
        itemsPayload.push({ productId: li.productId, colorName: li.colorName, qty: li.qty, ...(prescription ? { prescription } : {}) });
      }

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: f.name, phone: mobile,
          whatsapp: contactMode === "whatsapp" ? (f.whatsapp ?? "").trim() : "",
          email: email,
          zone, address: f.address, area: f.area, note: f.note,
          items: itemsPayload,
        }),
      });
      const j = await res.json().catch(() => null);
      if (!res.ok || !j?.orderNo) {
        toast.error(j?.error ?? "Could not place your order.");
        return;
      }
      if (!directProduct) clear();
      router.push(`/order/success?no=${encodeURIComponent(j.orderNo)}`);
    } catch (err) {
      toast.error((err as Error).message || "Something went wrong. Please try again.");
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
              {(directVariant?.imageUrl || directProduct.variants[0]?.imageUrl) ? (
                <img src={img((directVariant?.imageUrl || directProduct.variants[0]?.imageUrl || ""), 220)} alt="" className="size-24 rounded-2xl border border-brand-border bg-white object-contain" />
              ) : (
                <div className="size-24 shrink-0 rounded-2xl border border-brand-border bg-brand-gray" aria-hidden="true" />
              )}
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
                        <button key={v.colorName} type="button" disabled={unavailable} onClick={() => setSelectedColor(v.colorName)}
                          title={unavailable ? `${v.colorName} (Unavailable)` : v.colorName}
                          className={cn("relative size-10 rounded-full border border-brand-border transition", selected && "ring-2 ring-brand-dark ring-offset-2", unavailable && "cursor-not-allowed opacity-35")}
                          style={{ background: v.hex }} aria-label={v.colorName}>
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
            <input name="phone" required type="tel" autoComplete="tel" placeholder="01XXXXXXXXX" value={phoneValue} onChange={(e) => setPhoneValue(e.target.value)} className={cn(input, "font-normal normal-case")} /></label>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-bold uppercase">{contactMode === "whatsapp" ? "WhatsApp Number" : "Email"} <span className="font-normal normal-case text-brand-muted">(optional)</span></p>
            <button type="button" onClick={() => { setContactMode((m) => (m === "whatsapp" ? "email" : "whatsapp")); setContactValue(""); }}
              className="font-mono text-[11px] font-bold text-accent-neon underline">
              Switch to {contactMode === "whatsapp" ? "Email" : "WhatsApp"}
            </button>
          </div>
          {contactMode === "whatsapp" ? (
            <div className="relative">
              <input name="whatsapp" type="tel" placeholder="01XXXXXXXXX" value={contactValue} onChange={(e) => setContactValue(e.target.value)} className={cn(input, "pr-16 font-normal normal-case")} />
              <button type="button" onClick={() => { if (phoneValue.trim()) setContactValue(phoneValue.trim()); }}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full border border-brand-border bg-brand-offwhite px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-brand-dark hover:bg-brand-gray"
                title="Same as mobile number">
                Same
              </button>
            </div>
          ) : (
            <input name="email" type="email" autoComplete="email" placeholder="you@example.com" value={contactValue} onChange={(e) => setContactValue(e.target.value)} className={cn(input, "font-normal normal-case")} />
          )}
        </div>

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

        {/* Per-item prescription */}
        <div className="space-y-4 rounded-3xl border border-brand-border bg-white p-5">
          <div>
            <h3 className="text-base font-bold">Prescription / Power (Optional)</h3>
            <p className="text-xs text-brand-muted">Default is unchecked. Add power only for the frame(s) that need it. You can add different prescriptions for different frames.</p>
          </div>
          {lineItems.map((li) => {
            const rx = getRx(li.key);
            return (
              <div key={li.key} className="rounded-2xl border border-brand-border bg-brand-offwhite p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 items-center gap-3">
                    {li.image ? (
                      <img src={img(li.image, 100)} alt="" className="size-12 shrink-0 rounded-xl border border-brand-border bg-white object-contain" />
                    ) : (
                      <div className="size-12 shrink-0 rounded-xl border border-brand-border bg-brand-gray" aria-hidden="true" />
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-bold leading-snug">{li.title}</p>
                      <p className="text-[11px] text-brand-muted">{li.colorName} · Qty {li.qty}</p>
                    </div>
                  </div>
                  <label className="flex shrink-0 cursor-pointer items-center gap-2 self-start text-xs font-semibold sm:self-auto">
                    <input type="checkbox" checked={rx.enabled} onChange={(e) => setRx(li.key, { enabled: e.target.checked })} className="size-4 accent-black" />
                    <span>Add prescription/power</span>
                  </label>
                </div>

                {rx.enabled && (
                  <div className="mt-4 space-y-3 border-t border-brand-border pt-4">
                    <div className="grid grid-cols-2 gap-2 rounded-xl bg-brand-gray p-1 text-xs font-bold">
                      {(["upload", "manual"] as const).map((m) => (
                        <button key={m} type="button" onClick={() => setRx(li.key, { mode: m })}
                          className={cn("rounded-lg py-2 transition", rx.mode === m ? "bg-white shadow-sm" : "text-brand-muted")}>
                          {m === "upload" ? "Upload Card Photo" : "Enter Power Manually"}
                        </button>
                      ))}
                    </div>

                    {rx.mode === "upload" ? (
                      <label className="block cursor-pointer rounded-2xl border-2 border-dashed border-brand-border bg-white p-4 text-center hover:bg-brand-gray">
                        <Upload className="mx-auto mb-1 size-5 text-brand-muted" />
                        <p className="text-xs font-medium">{rx.file ? `✓ ${rx.file.name}` : "Click to upload prescription (JPG/PNG/PDF, max 4MB)"}</p>
                        <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" hidden
                          onChange={(e) => { const file = e.target.files?.[0]; if (file) setRx(li.key, { file }); }} />
                      </label>
                    ) : (
                      <div className="space-y-2 rounded-2xl border border-brand-border bg-white p-4">
                        {([ ["Right (OD)", "right"], ["Left (OS)", "left"] ] as const).map(([label, side]) => (
                          <div key={side} className="grid grid-cols-4 items-center gap-2">
                            <span className="text-xs font-bold">{label}</span>
                            {(["Sph", "Cyl", "Axis"] as const).map((k) => {
                              const key = `${side}${k}` as keyof RxState;
                              return <input key={k} value={String(rx[key] ?? "")} onChange={(e) => setRx(li.key, { [key]: e.target.value } as Partial<RxState>)} placeholder={k.toUpperCase()} maxLength={12} className={cn(small, "text-center")} />;
                            })}
                          </div>
                        ))}
                        <label className="grid grid-cols-4 items-center gap-2"><span className="text-xs font-bold">ADD</span>
                          <input value={rx.pd} onChange={(e) => setRx(li.key, { pd: e.target.value })} placeholder="e.g. Near vision / PD 63" maxLength={30} className={cn(small, "col-span-3")} /></label>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <aside className="h-fit space-y-5 rounded-3xl border border-brand-border bg-brand-offwhite p-6 lg:sticky lg:top-28">
        <h2 className="font-mono text-sm font-extrabold uppercase">Order Summary</h2>
        <div className="max-h-72 space-y-3 overflow-y-auto">
          {lineItems.map((li) => (
            <div key={li.key} className="flex gap-3 text-xs">
              {li.image ? (
                <img src={img(li.image, 120)} alt="" className="size-14 rounded-xl border border-brand-border bg-white object-contain" />
              ) : (
                <div className="size-14 shrink-0 rounded-xl border border-brand-border bg-brand-gray" aria-hidden="true" />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{li.title}</p>
                <p className="text-brand-muted">{li.colorName} · {li.qty}</p>
                {getRx(li.key).enabled && <p className="mt-0.5 text-[10px] font-semibold text-accent-neon">Prescription added</p>}
              </div>
              <span className="font-mono font-bold">{taka(li.price * li.qty)}</span>
            </div>
          ))}
        </div>
        <div className="space-y-2 border-t border-brand-border pt-4 font-mono text-sm">
          <div className="flex justify-between"><span>Subtotal</span><span>{taka(subtotal)}</span></div>
          <div className="flex justify-between"><span>Delivery</span><span>{fee === 0 ? <span className="font-semibold text-emerald-700">FREE {hasFreeDelivery ? "(Gift)" : ""}</span> : taka(fee)}</span></div>
          {anyPrescription ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 px-3 py-3 text-[11px] leading-relaxed text-amber-900">
              <p className="font-bold">Power price will be confirmed by our team.</p>
              <p className="mt-1">Someone from the panel will contact you shortly regarding the power/lens price. Total = frame price + lens/power charge (to be confirmed).</p>
            </div>
          ) : (
            <div className="flex justify-between border-t border-brand-border pt-2 text-base font-extrabold"><span>Total</span><span>{taka(subtotal + fee)}</span></div>
          )}
        </div>
        <div className="space-y-1.5 rounded-2xl border border-brand-border bg-white p-3 text-[11px] text-brand-muted">
          <p className="flex items-center gap-2 font-bold text-brand-dark"><Banknote className="size-4" /> Cash on Delivery</p>
          <p className="flex items-center gap-2"><Truck className="size-4" /> Pay when your frames arrive.</p>
        </div>
        <button disabled={loading || (directProduct ? directUnavailable : items.length === 0)} className="w-full rounded-full bg-brand-dark py-4 font-mono text-xs font-bold uppercase tracking-wider text-white transition hover:bg-black disabled:opacity-60">
          {loading ? "Submitting..." : anyPrescription ? "Submit Prescription for Fitting Quote" : `Place Order — ${taka(subtotal + fee)}`}
        </button>
        <p className="text-center text-[10px] text-brand-muted">
          {anyPrescription ? "Frame price is confirmed now. Lens/power price will be confirmed by our team after review." : "Final price is confirmed from our catalog when you place the order."}
        </p>
      </aside>
    </form>
  );
}
