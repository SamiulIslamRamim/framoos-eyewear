"use client";
import { useState } from "react";
import { toast } from "sonner";
import { SITE, waLink } from "@/lib/config";

export function NewsletterForm() {
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"whatsapp" | "email">("whatsapp");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const payload = mode === "whatsapp" ? { whatsapp: fd.get("whatsapp") } : { email: fd.get("email") };
    setLoading(true);
    const res = await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    setLoading(false);
    if (!res.ok) return toast.error((await res.json().catch(() => null))?.error ?? "Enter a valid contact.");
    form.reset();
    toast.success("You're on the Drop Pass list!");
    if (mode === "whatsapp") {
      window.open(waLink(`Hello FRAMOOS, please add me to new frame arrival updates. My WhatsApp: ${String(payload.whatsapp ?? "")}`), "_blank");
    }
  }

  return (
    <div className="space-y-2 font-mono">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-bold uppercase tracking-wider text-brand-muted">Get drop alerts via {mode}</span>
        <button type="button" onClick={() => setMode((m) => (m === "whatsapp" ? "email" : "whatsapp"))} className="text-[10px] font-bold text-accent-neon underline">
          Switch to {mode === "whatsapp" ? "Email" : "WhatsApp"}
        </button>
      </div>
      <form onSubmit={onSubmit} className="flex gap-2">
        {mode === "whatsapp" ? (
          <input name="whatsapp" type="tel" required placeholder="WhatsApp number (01XXXXXXXXX)"
            className="min-w-0 flex-1 rounded-full border border-brand-border bg-brand-offwhite px-4 py-2 text-xs outline-none focus:border-brand-dark" />
        ) : (
          <input name="email" type="email" required placeholder="Enter email address"
            className="min-w-0 flex-1 rounded-full border border-brand-border bg-brand-offwhite px-4 py-2 text-xs outline-none focus:border-brand-dark" />
        )}
        <button disabled={loading} className="rounded-full bg-brand-dark px-4 py-2 text-[10px] font-bold uppercase text-white hover:bg-black disabled:opacity-60">Join</button>
      </form>
      <p className="text-[10px] text-brand-muted">FRAMOOS WhatsApp: {SITE.whatsapp}</p>
    </div>
  );
}
