"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { ProductInput } from "@/lib/validators/product";
import { frameWidthCalc, suggestFit, templeStamp, type FitSize } from "@/lib/fit";
import { toPayload } from "@/lib/product-mappers";
import { uploadToImageKit } from "@/lib/upload-client";
import { taka } from "@/lib/format";

const GLASS_OPTIONS = [
  "Demo plastic glass",
  "Built-in Blue Cut glass",
  "Built-in Blue Cut + Photo Sun glass",
  "White glass with UV protection",
] as const;

const EMPTY: ProductInput = {
  title: "", brand: "", sku: "", price: 0, originalPrice: null, description: "", stockQty: 10,
  flags: { isNew: true, isBestSeller: false, isPremium: false, isFeatured: false, isLimitedDrop: false, inStock: true, isPublished: true, freeDelivery: true },
  variants: [{ colorName: "Matte Obsidian", hex: "#000000", imageUrl: "", imageFileId: null, images: [], inStock: true }],
  images: [],
  measurements: { lensWidth: 54, bridge: 20, temple: 147, frameWidth: 128, fit: "MEDIUM FIT", fitMode: "AUTO" },
  materials: { materialSlugs: [], note: "", lensCoating: "Demo plastic glass", hinge: "", weight: "", gender: "UNISEX", faceMatch: "" },
};

const FLAGS = [
  ["isNew", "New Arrival"], ["isBestSeller", "Best Seller"], ["isPremium", "Premium Series"],
  ["isFeatured", "Featured Drop"], ["isLimitedDrop", "Limited Drop"],
  ["inStock", "In Stock"], ["isPublished", "Published"], ["freeDelivery", "Free Delivery (Gift)"],
] as const;

const MEASURES = [
  ["lensWidth", "Lens Width"],
  ["bridge", "Bridge Width"],
  ["temple", "Arm / Temple"],
] as const;

const FIT_OPTIONS: FitSize[] = ["SMALL FIT", "MEDIUM FIT", "LARGE FIT"];

const field = "border-dark-border bg-dark-surface";

function Section({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4 rounded-xl border border-dark-border bg-dark-card p-5">
      <h2 className="flex items-center gap-2 text-sm font-bold">
        <span className="grid size-6 place-items-center rounded bg-neon font-mono text-xs text-black">{n}</span>{title}
      </h2>
      {children}
    </section>
  );
}

type Option = { name: string; slug: string; active?: boolean };

export function ProductForm({ brands, materials, initial, id }: { brands: Option[]; materials: Option[]; initial?: ProductInput; id?: string }) {
  const router = useRouter();
  const [f, setF] = useState<ProductInput>(initial ?? EMPTY);
  const [preview, setPreview] = useState(0);
  const [busy, setBusy] = useState(false);

  const set = <K extends keyof ProductInput>(k: K, v: ProductInput[K]) => setF((s) => ({ ...s, [k]: v }));
  const setM = (k: "lensWidth" | "bridge" | "temple" | "frameWidth", v: number) =>
    setF((s) => {
      const measurements = { ...s.measurements, [k]: v };
      measurements.frameWidth = frameWidthCalc(measurements.lensWidth, measurements.bridge);
      if (measurements.fitMode === "AUTO") measurements.fit = suggestFit(measurements);
      return { ...s, measurements };
    });
  const setFitMode = (mode: "AUTO" | "MANUAL") =>
    setF((s) => {
      const measurements = { ...s.measurements, fitMode: mode };
      if (mode === "AUTO") measurements.fit = suggestFit(measurements);
      return { ...s, measurements };
    });
  const setFitManual = (fit: FitSize) =>
    setF((s) => ({ ...s, measurements: { ...s.measurements, fit, fitMode: "MANUAL" } }));
  const setX = <K extends keyof ProductInput["materials"]>(k: K, v: ProductInput["materials"][K]) => setF((s) => ({ ...s, materials: { ...s.materials, [k]: v } }));
  const setFlag = (k: keyof ProductInput["flags"], v: boolean) => setF((s) => ({ ...s, flags: { ...s.flags, [k]: v } }));
  const setVariant = (i: number, patch: Partial<ProductInput["variants"][number]>) =>
    setF((s) => ({ ...s, variants: s.variants.map((v, j) => (j === i ? { ...v, ...patch } : v)) }));

  async function withBusy<T>(fn: () => Promise<T>) {
    setBusy(true);
    try { return await fn(); } catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  }
  const addVariantImages = (i: number, files: FileList | null) => files && withBusy(async () => {
    const added: { url: string; fileId: string | null }[] = [];
    for (const file of Array.from(files)) added.push(await uploadToImageKit(file));
    setF((s) => ({
      ...s,
      variants: s.variants.map((v, j) => {
        if (j !== i) return v;
        const images = [...(v.images ?? []), ...added].slice(0, 10);
        const primary = images[0];
        return { ...v, images, imageUrl: primary?.url ?? "", imageFileId: primary?.fileId ?? null };
      }),
    }));
  });
  const removeVariantImage = (vi: number, imageIndex: number) =>
    setF((s) => ({
      ...s,
      variants: s.variants.map((v, j) => {
        if (j !== vi) return v;
        const images = (v.images ?? []).filter((_, k) => k !== imageIndex);
        const primary = images[0];
        return { ...v, images, imageUrl: primary?.url ?? "", imageFileId: primary?.fileId ?? null };
      }),
    }));
  const uploadGallery = (files: FileList | null) => files && withBusy(async () => {
    const added: ProductInput["images"] = [];
    for (const file of Array.from(files)) added.push(await uploadToImageKit(file));
    setF((s) => ({ ...s, images: [...s.images, ...added].slice(0, 10) }));
  });

  async function save() {
    if (!f.title.trim()) return toast.warning("Please enter a product name.");
    if (!f.brand) return toast.warning("Please choose a brand.");
    setBusy(true);
    const res = await fetch(id ? `/api/admin/products/${id}` : "/api/admin/products", {
      method: id ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f),
    });
    setBusy(false);
    if (!res.ok) {
      const j = await res.json().catch(() => null);
      const first = j?.issues && Object.entries(j.issues.fieldErrors ?? {})[0];
      return toast.error(first ? `${first[0]}: ${(first[1] as string[])[0]}` : j?.error ?? "Save failed");
    }
    toast.success(`"${f.title}" saved`);
    router.push("/admin");
    router.refresh();
  }

  const m = f.measurements;
  const suggestedFit = suggestFit(m);
  const effectiveFit = m.fitMode === "MANUAL" ? m.fit : suggestedFit;
  const calcFrameWidth = frameWidthCalc(m.lensWidth, m.bridge);
  const cur = f.variants[preview] ?? f.variants[0];

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-8">
        <Section n={1} title="General Product Details">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5"><Label>Product Title / Model Name</Label>
              <Input className={field} value={f.title} onChange={(e) => set("title", e.target.value)} /></div>
            <div className="space-y-1.5"><Label>Brand Name</Label>
              <Select value={f.brand} onValueChange={(v) => set("brand", v)}>
                <SelectTrigger className={field}><SelectValue placeholder="Select brand" /></SelectTrigger>
                <SelectContent>{brands.map((b) => <SelectItem key={b.slug} value={b.name}>{b.name}{b.active === false ? " (disabled)" : ""}</SelectItem>)}</SelectContent>
              </Select></div>
            <div className="space-y-1.5"><Label>Model Code / SKU</Label>
              <Input className={`${field} font-mono`} value={f.sku} onChange={(e) => set("sku", e.target.value.toUpperCase())} /></div>
            <div className="space-y-1.5"><Label>Stock Quantity</Label>
              <Input className={field} type="number" min={0} value={f.stockQty} onChange={(e) => set("stockQty", Number(e.target.value))} /></div>
            <div className="space-y-1.5"><Label>Retail Price (৳)</Label>
              <Input className={field} type="number" min={0} value={f.price} onChange={(e) => set("price", Number(e.target.value))} /></div>
            <div className="space-y-1.5"><Label>Original / Strike Price (৳)</Label>
              <Input className={field} type="number" min={0} value={f.originalPrice ?? ""} onChange={(e) => set("originalPrice", e.target.value ? Number(e.target.value) : null)} /></div>
          </div>
          <div className="space-y-1.5"><Label>Product Description</Label>
            <Textarea rows={3} className={field} value={f.description} onChange={(e) => set("description", e.target.value)} /></div>
        </Section>

        <Section n={2} title="Status Badges">
          <div className="grid gap-3 sm:grid-cols-2">
            {FLAGS.map(([k, label]) => (
              <label key={k} className="flex items-center justify-between rounded-lg border border-dark-border bg-dark-surface px-4 py-3 text-sm">
                {label}<Switch checked={f.flags[k]} onCheckedChange={(v) => setFlag(k, v)} />
              </label>
            ))}
          </div>
        </Section>

        <Section n={3} title="Color Variants">
          <p className="text-xs text-muted-foreground">Each color can have multiple images. The first image is used as the main image.</p>
          {f.variants.map((v, i) => {
            const vImages = v.images?.length ? v.images : (v.imageUrl ? [{ url: v.imageUrl, fileId: v.imageFileId ?? null }] : []);
            return (
              <div key={i} className={`space-y-3 rounded-lg border p-3 ${i === preview ? "border-neon" : "border-dark-border"}`}>
                <div className="flex flex-wrap items-center gap-3">
                  <input type="color" value={v.hex} onChange={(e) => setVariant(i, { hex: e.target.value })}
                    onClick={() => setPreview(i)} className="size-10 cursor-pointer rounded border-0 bg-transparent" aria-label="Pick color" />
                  <Input className={`${field} min-w-[10rem] flex-1`} placeholder="Color name" value={v.colorName}
                    onFocus={() => setPreview(i)} onChange={(e) => setVariant(i, { colorName: e.target.value })} />
                  <label className="flex items-center gap-2 text-xs text-gray-300">
                    <Switch checked={v.inStock ?? true} onCheckedChange={(val) => setVariant(i, { inStock: val })} />
                    {v.inStock === false ? "Out of stock" : "Available"}
                  </label>
                  <Button type="button" size="icon" variant="ghost" className="ml-auto text-red-400" disabled={f.variants.length === 1}
                    onClick={() => { set("variants", f.variants.filter((_, j) => j !== i)); setPreview(0); }}><Trash2 className="size-4" /></Button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {vImages.map((img, imgIdx) => (
                    <div key={`${img.url}-${imgIdx}`} className="group relative">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img.url} alt="" className="size-16 rounded-lg border border-dark-border object-cover" />
                      {imgIdx === 0 && <span className="absolute left-1 top-1 rounded bg-black/80 px-1 py-0.5 text-[8px] font-bold text-neon">MAIN</span>}
                      <button type="button" onClick={() => removeVariantImage(i, imgIdx)}
                        className="absolute -right-1.5 -top-1.5 hidden rounded-full bg-red-500 p-1 text-white group-hover:block" aria-label="Remove image">
                        <Trash2 className="size-3" />
                      </button>
                    </div>
                  ))}
                  <label className="grid size-16 cursor-pointer place-items-center rounded-lg border border-dashed border-dark-border text-muted-foreground hover:border-neon hover:text-neon">
                    <Upload className="size-4" />
                    <input type="file" accept="image/*" multiple hidden onChange={(e) => { addVariantImages(i, e.target.files); e.currentTarget.value = ""; }} />
                  </label>
                </div>
                <p className="text-[11px] text-muted-foreground">{vImages.length ? `${vImages.length} image(s) for this color` : "No images yet. Upload one or more images for this color."}</p>
              </div>
            );
          })}
          <Button type="button" variant="outline" size="sm" className="border-dark-border bg-transparent"
            onClick={() => set("variants", [...f.variants, { colorName: "", hex: "#222222", imageUrl: "", imageFileId: null, images: [], inStock: true }])}>
            <Plus className="size-4" /> Add Color
          </Button>

          <div className="border-t border-dark-border pt-4">
            <Label>Gallery Images (multi-angle, max 10)</Label>
            <div className="mt-2 flex flex-wrap gap-3">
              {f.images.map((im, i) => (
                <div key={im.url} className="group relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={im.url} alt="" className="size-20 rounded-lg object-cover" />
                  <button type="button" onClick={() => set("images", f.images.filter((_, j) => j !== i))}
                    className="absolute -right-1.5 -top-1.5 hidden rounded-full bg-red-500 p-1 group-hover:block"><Trash2 className="size-3" /></button>
                </div>
              ))}
              <label className="grid size-20 cursor-pointer place-items-center rounded-lg border border-dashed border-dark-border text-muted-foreground hover:border-neon">
                <Plus /><input type="file" accept="image/*" multiple hidden onChange={(e) => uploadGallery(e.target.files)} />
              </label>
            </div>
          </div>
        </Section>

        <Section n={4} title="Frame Measurements & Ergonomics">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {MEASURES.map(([k, label]) => (
              <div key={k} className="space-y-1.5"><Label className="text-xs">{label} (mm)</Label>
                <Input className={`${field} font-mono`} type="number" value={m[k]} onChange={(e) => setM(k, Number(e.target.value))} /></div>
            ))}
            <div className="space-y-1.5">
              <Label className="text-xs">Frame Width (mm)</Label>
              <Input className={`${field} font-mono`} type="number" value={calcFrameWidth} readOnly />
              <p className="text-[10px] text-muted-foreground">Auto: (lens × 2) + bridge</p>
            </div>
          </div>

          <div className="space-y-3 rounded-lg border border-dark-border bg-dark-surface p-3">
            <div className="flex flex-wrap items-center gap-2 font-mono text-sm">
              <span className="rounded bg-black px-3 py-1.5 text-neon">{templeStamp(m.lensWidth, m.bridge, m.temple)}</span>
              <span className="rounded border border-neon/40 px-3 py-1.5 text-xs text-neon">SUGGESTED: {suggestedFit}</span>
              <span className="rounded border border-dark-border px-3 py-1.5 text-xs text-gray-300">FRAME WIDTH: {calcFrameWidth} mm</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label className="text-xs">Fit Mode</Label>
                <Select value={m.fitMode} onValueChange={(v) => setFitMode(v as "AUTO" | "MANUAL")}>
                  <SelectTrigger className={field}><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="AUTO">Auto (use suggestion)</SelectItem>
                    <SelectItem value="MANUAL">Manual override</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Fit Size {m.fitMode === "AUTO" ? "(auto)" : "(manual)"}</Label>
                <Select value={effectiveFit} onValueChange={(v) => setFitManual(v as FitSize)} disabled={m.fitMode === "AUTO"}>
                  <SelectTrigger className={field}><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {FIT_OPTIONS.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <p className="text-[11px] text-muted-foreground">Auto uses lens width as the main signal and bridge + temple to catch edge cases. Use manual override for unusual frame shapes.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Materials (select all that apply)</Label>
              <div className="flex flex-wrap gap-2 rounded-lg border border-dark-border bg-dark-surface p-3">
                {materials.map((m) => {
                  const on = f.materials.materialSlugs.includes(m.slug);
                  return (
                    <button
                      key={m.slug}
                      type="button"
                      onClick={() => setX("materialSlugs", on ? f.materials.materialSlugs.filter((s) => s !== m.slug) : [...f.materials.materialSlugs, m.slug])}
                      className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${on ? "border-neon bg-neon/15 text-neon" : "border-dark-border text-gray-400 hover:text-white"}`}
                    >
                      {m.name}
                    </button>
                  );
                })}
                {!materials.length && <p className="text-xs text-muted-foreground">No materials yet. Add them from Admin → Brands & Materials.</p>}
              </div>
              <p className="text-[11px] text-muted-foreground">A frame can have multiple materials (e.g. plastic and steel). It will appear in each selected material filter.</p>
            </div>
            <div className="space-y-1.5"><Label>Material description</Label>
              <Input className={field} placeholder="Italian Acetate & Titanium" value={f.materials.note} onChange={(e) => setX("note", e.target.value)} /></div>
            <div className="space-y-1.5">
              <Label>Glass / Lens Option</Label>
              <Select
                value={GLASS_OPTIONS.includes(f.materials.lensCoating as (typeof GLASS_OPTIONS)[number]) ? f.materials.lensCoating : "__custom__"}
                onValueChange={(v) => setX("lensCoating", v === "__custom__" ? "" : v)}
              >
                <SelectTrigger className={field}><SelectValue placeholder="Select glass option" /></SelectTrigger>
                <SelectContent>
                  {GLASS_OPTIONS.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                  <SelectItem value="__custom__">Custom...</SelectItem>
                </SelectContent>
              </Select>
              {!GLASS_OPTIONS.includes(f.materials.lensCoating as (typeof GLASS_OPTIONS)[number]) && (
                <Input className={field} placeholder="Enter custom glass/lens option" value={f.materials.lensCoating} onChange={(e) => setX("lensCoating", e.target.value)} />
              )}
              <p className="text-[11px] text-muted-foreground">Default is demo plastic glass. Choose a preset or enter a custom option.</p>
            </div>
            <div className="space-y-1.5"><Label>Hinge</Label>
              <Input className={field} placeholder="Spring Hinge" value={f.materials.hinge} onChange={(e) => setX("hinge", e.target.value)} /></div>
            <div className="space-y-1.5"><Label>Weight</Label>
              <Input className={field} placeholder="18g" value={f.materials.weight} onChange={(e) => setX("weight", e.target.value)} /></div>
            <div className="space-y-1.5"><Label>Gender</Label>
              <Select value={f.materials.gender} onValueChange={(v) => setX("gender", v as ProductInput["materials"]["gender"])}>
                <SelectTrigger className={field}><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="UNISEX">Unisex (shows in Men & Women)</SelectItem>
                  <SelectItem value="MEN">Men</SelectItem>
                  <SelectItem value="WOMEN">Women</SelectItem>
                </SelectContent>
              </Select></div>
          </div>
        </Section>

        <div className="flex gap-3">
          <Button onClick={save} disabled={busy} className="font-bold">{busy ? "Working…" : id ? "UPDATE PRODUCT" : "SAVE PRODUCT"}</Button>
          <Button variant="outline" className="border-dark-border bg-transparent" onClick={() => router.push("/admin")}>Cancel</Button>
        </div>
      </div>

      <aside className="space-y-6 lg:col-span-4">
        <div className="sticky top-6 space-y-6">
          <div className="overflow-hidden rounded-2xl bg-white text-brand-dark">
            <div className="relative aspect-[4/3] bg-brand-gray">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {cur?.imageUrl && <img src={cur.imageUrl} alt="" className="size-full object-cover" />}
              <div className="absolute left-3 top-3 flex gap-1.5 text-[10px] font-bold">
                {f.flags.isNew && <span className="rounded bg-brand-dark px-2 py-1 text-white">NEW</span>}
                {f.flags.isBestSeller && <span className="rounded bg-accent-neon px-2 py-1 text-white">BESTSELLER</span>}
                {f.flags.isPremium && <span className="rounded bg-accent-pink px-2 py-1 text-white">PREMIUM</span>}
              </div>
            </div>
            <div className="space-y-2 p-4">
              <p className="text-xs text-brand-muted">{f.brand || "Brand"}</p>
              <h3 className="font-bold">{f.title || "FRAMOOS Frame"}</h3>
              <p className="font-mono text-xs text-brand-muted">{templeStamp(m.lensWidth, m.bridge, m.temple)} · {effectiveFit}</p>
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-extrabold">{taka(f.price)}</span>
                {f.originalPrice ? <span className="text-sm text-brand-muted line-through">{taka(f.originalPrice)}</span> : null}
              </div>
              <div className="flex gap-1.5">
                {f.variants.map((v, i) => (
                  <button key={i} type="button" onClick={() => setPreview(i)} aria-label={v.colorName}
                    className={`size-5 rounded-full border ${i === preview ? "ring-2 ring-accent-neon ring-offset-1" : ""}`} style={{ background: v.hex }} />
                ))}
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-dark-border bg-black p-4">
            <p className="mb-2 font-mono text-[10px] tracking-widest text-muted-foreground">OUTPUT PAYLOAD</p>
            <pre className="max-h-72 overflow-auto font-mono text-[11px] leading-relaxed text-neon">{JSON.stringify(toPayload(f), null, 2)}</pre>
          </div>
        </div>
      </aside>
    </div>
  );
}