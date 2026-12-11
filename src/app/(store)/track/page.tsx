import type { Metadata } from "next";
import { TrackForm } from "@/components/store/track-form";

export const metadata: Metadata = { title: "Track Order — FRAMOOS°" };

export default async function TrackPage({ searchParams }: { searchParams: Promise<{ no?: string }> }) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="mb-2 text-3xl font-extrabold tracking-tight sm:text-4xl">TRACK YOUR ORDER</h1>
      <p className="mb-8 text-sm text-brand-muted">Enter your order number and the mobile number you ordered with.</p>
      <TrackForm initialNo={(await searchParams).no ?? ""} />
    </div>
  );
}