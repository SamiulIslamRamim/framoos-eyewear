"use client";
import { useRef, useState } from "react";
import { CloudUpload } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const MAX = 4 * 1024 * 1024;
const input = "w-full rounded-xl border border-brand-border bg-white p-3 text-xs outline-none focus:border-brand-dark";

/** Shrinks big photos so uploads stay small and fast. PDFs pass through. */
async function prepare(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.85));
    return blob ? new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" }) : file;
  } catch {
    throw new Error("Couldn't read that image. Please upload a JPG, PNG or PDF.");
  }
}

export function PrescriptionForm({ productId }: { productId: string }) {
  const [mode, setMode] = useState<"upload" | "manual">("upload");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [drag, setDrag] = useState(false);
  const ref = useRef<HTMLInputElement>(null);

  async function pick(f?: File) {
    if (!f) return;
    try {
      const p = await prepare(f);
      if (p.size > MAX) return toast.error("File must be under 4 MB.");
      setFile(p);
    } catch (e) { toast.error((e as Error).message); }
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (mode === "upload" && !file) return toast.error("Please attach your prescription.");
    const fd = new FormData(form);
    fd.set("mode", mode);
    fd.set("productId", productId);
    if (mode === "upload" && file) fd.set("card", file);
    setLoading(true);
    const res = await fetch("/api/prescriptions", { method: "POST", body: fd });
    setLoading(false);
    if (!res.ok) return toast.error((await res.json().catch(() => null))?.error ?? "Submission failed");
    toast.success("Prescription submitted! Our optical specialist will contact you on WhatsApp/Email with your lens quote.");
    form.reset(); setFile(null);
  }

  const eye = (label: string, p: string) => (
    <div className="grid grid-cols-4 items-center gap-2">
      <span className="text-xs font-bold">{label}</span>
      {["Sph", "Cyl", "Axis"].map((k) => <input key={k} name={p + k} placeholder={k.toUpperCase()} maxLength={12} className={cn(input, "p-2.5 text-center")} />)}
    </div>
  );

  return (
    <div className="space-y-4 rounded-3xl border border-brand-border bg-brand-offwhite p-5">
      <div className="border-b border-brand-border pb-3">
        <h3 className="text-base font-bold">Upload Power Card / Prescription</h3>
        <p className="text-xs text-brand-muted">Provide your contact info and prescription for custom lens fitting</p>
      </div>
      <div className="grid grid-cols-2 gap-2 rounded-xl bg-brand-gray p-1 text-xs font-bold">
        {(["upload", "manual"] as const).map((m) => (
          <button key={m} type="button" onClick={() => setMode(m)} className={cn("rounded-lg py-2 transition", mode === m ? "bg-white shadow-sm" : "text-brand-muted")}>
            {m === "upload" ? "Upload Card Photo" : "Enter Power Manually"}
          </button>
        ))}
      </div>
      <form onSubmit={onSubmit} className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block"><span className="mb-1 block text-xs font-bold">WhatsApp Number *</span>
            <input name="whatsapp" type="tel" required placeholder="+880 1700-000000" className={input} /></label>
          <label className="block"><span className="mb-1 block text-xs font-bold">Email Address *</span>
            <input name="email" type="email" required placeholder="your.name@gmail.com" className={input} /></label>
        </div>

        {mode === "upload" ? (
          <div>
            <span className="mb-1 block text-xs font-bold">Upload Power Card / Prescription Image *</span>
            <div onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
              onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files?.[0]); }}
              onClick={() => ref.current?.click()}
              className={cn("cursor-pointer rounded-2xl border-2 border-dashed bg-white p-4 text-center transition hover:bg-brand-gray", drag ? "border-brand-dark" : "border-brand-border")}>
              <CloudUpload className="mx-auto mb-1 size-6 text-brand-muted" />
              <p className="text-xs font-medium">{file ? `✓ ${file.name} (${Math.round(file.size / 1024)} KB)` : "Click to upload or drag & drop your prescription here"}</p>
              <p className="mt-1 text-[10px] text-brand-muted">JPG, PNG or PDF up to 4MB · stored privately</p>
              <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp,application/pdf" hidden onChange={(e) => pick(e.target.files?.[0])} />
            </div>
          </div>
        ) : (
          <div className="space-y-2 rounded-2xl border border-brand-border bg-white p-4">
            {eye("Right (OD)", "right")}{eye("Left (OS)", "left")}
            <label className="grid grid-cols-4 items-center gap-2"><span className="text-xs font-bold">PD (mm)</span>
              <input name="pd" placeholder="e.g. 63" maxLength={12} className={cn(input, "col-span-3 p-2.5")} /></label>
          </div>
        )}

        <button disabled={loading} className="w-full rounded-xl bg-brand-dark py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-black disabled:opacity-60">
          {loading ? "Submitting…" : "Submit Prescription for Fitting Quote"}
        </button>
      </form>
    </div>
  );
}