"use client";
import { useState } from "react";
import { toast } from "sonner";

export function NewsletterForm() {
  const [loading, setLoading] = useState(false);
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setLoading(true);
    const res = await fetch("/api/newsletter", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: new FormData(form).get("email") }),
    });
    setLoading(false);
    if (!res.ok) return toast.error("Enter a valid email.");
    form.reset();
    toast.success("You're on the Drop Pass list!");
  }
  return (
    <form onSubmit={onSubmit} className="flex gap-2 font-mono">
      <input name="email" type="email" required placeholder="Enter email address"
        className="min-w-0 flex-1 rounded-full border border-brand-border bg-brand-offwhite px-4 py-2 text-xs outline-none focus:border-brand-dark" />
      <button disabled={loading} className="rounded-full bg-brand-dark px-4 py-2 text-[10px] font-bold uppercase text-white hover:bg-black disabled:opacity-60">Join</button>
    </form>
  );
}