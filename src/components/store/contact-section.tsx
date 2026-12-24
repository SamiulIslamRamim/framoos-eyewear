"use client";
import { useState } from "react";
import { Mail, MapPin, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { SITE, waLink } from "@/lib/config";

const input = "w-full rounded-2xl border border-brand-border bg-white px-4 py-3 outline-none focus:border-brand-dark";

export function ContactSection() {
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"whatsapp" | "email">("whatsapp");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setLoading(true);
    const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...fd, mode }) });
    setLoading(false);
    if (!res.ok) return toast.error((await res.json().catch(() => null))?.error ?? "Please fill in all fields.");

    const msg = `Hello FRAMOOS, I need help.\nName: ${fd.name}\n${mode === "whatsapp" ? `WhatsApp: ${fd.whatsapp}` : `Email: ${fd.email}`}\nMessage: ${fd.message}`;
    window.open(waLink(msg), "_blank");
    form.reset();
    toast.success("Saved! WhatsApp opened with your message ready to send.");
  }

  return (
    <section id="contact" className="border-t border-brand-border bg-white py-16">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="space-y-4 lg:col-span-5">
          <span className="block font-mono text-xs font-bold uppercase tracking-widest text-accent-neon">Get In Touch</span>
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">NEED HELP WITH FITTING OR PRESCRIPTION?</h2>
          <p className="text-xs font-medium leading-relaxed text-brand-muted sm:text-sm">Questions about prescription lens fitting or delivery? Message us and our optical specialists will assist you right away.</p>
          <div className="space-y-3 pt-2 font-mono text-xs">
            <div className="flex items-center gap-3"><span className="grid size-8 place-items-center rounded-full bg-brand-gray"><MessageCircle className="size-4" /></span>WhatsApp: {SITE.whatsapp}</div>
            <div className="flex items-center gap-3"><span className="grid size-8 place-items-center rounded-full bg-brand-gray"><Mail className="size-4" /></span>{SITE.email}</div>
            <div className="flex items-center gap-3"><span className="grid size-8 place-items-center rounded-full bg-brand-gray"><MapPin className="size-4" /></span>{SITE.address}</div>
          </div>
        </div>
        <div className="rounded-3xl border border-brand-border bg-brand-offwhite p-8 shadow-sm lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-3">
            <p className="font-mono text-xs font-bold uppercase">Contact via {mode === "whatsapp" ? "WhatsApp" : "Email"}</p>
            <button type="button" onClick={() => setMode((m) => (m === "whatsapp" ? "email" : "whatsapp"))} className="font-mono text-[11px] font-bold text-accent-neon underline">
              Switch to {mode === "whatsapp" ? "Email" : "WhatsApp"}
            </button>
          </div>
          <form onSubmit={onSubmit} className="space-y-4 font-mono text-xs">
            <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1"><span className="font-bold uppercase">Name</span><input name="name" required placeholder="Your full name" className={input} /></label>
              {mode === "whatsapp" ? (
                <label className="space-y-1"><span className="font-bold uppercase">WhatsApp Number</span><input name="whatsapp" required type="tel" placeholder="01XXXXXXXXX" className={input} /></label>
              ) : (
                <label className="space-y-1"><span className="font-bold uppercase">Email</span><input name="email" type="email" required placeholder="you@example.com" className={input} /></label>
              )}
            </div>
            <label className="block space-y-1"><span className="font-bold uppercase">Message / Query</span>
              <textarea name="message" rows={3} required placeholder="How can we help with your eyewear choice?" className={`${input} rounded-2xl`} /></label>
            <button disabled={loading} className="w-full rounded-2xl bg-brand-dark py-4 font-bold uppercase text-white shadow-md transition hover:bg-black disabled:opacity-60">
              {loading ? "Sending..." : "Send Message on WhatsApp"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
