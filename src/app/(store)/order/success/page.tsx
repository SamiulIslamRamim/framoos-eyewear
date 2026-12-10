import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";

export default async function Success({ searchParams }: { searchParams: Promise<{ no?: string }> }) {
  const no = (await searchParams).no ?? "";
  if (!/^OPX-[A-Z0-9]{6}$/.test(no)) notFound();
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <CheckCircle2 className="mx-auto size-16 text-accent-lime" />
      <h1 className="mt-6 text-3xl font-extrabold tracking-tight">ORDER PLACED!</h1>
      <p className="mt-2 text-sm text-brand-muted">Thank you. We'll call or WhatsApp you to confirm your order.</p>
      <div className="mt-8 rounded-3xl border border-brand-border bg-brand-offwhite p-6">
        <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-brand-muted">Your order number</p>
        <p className="mt-1 font-mono text-3xl font-extrabold tracking-wider">{no}</p>
        <p className="mt-3 text-xs text-brand-muted">Save this number. You'll need it with your mobile number to track your order.</p>
      </div>
      <div className="mt-8 flex flex-col justify-center gap-3 font-mono text-xs font-bold uppercase sm:flex-row">
        <Link href={`/track?no=${no}`} className="rounded-full bg-brand-dark px-8 py-3.5 text-white hover:bg-black">Track Order</Link>
        <Link href="/catalog" className="rounded-full border-2 border-brand-dark px-8 py-3.5 hover:bg-brand-gray">Continue Shopping</Link>
      </div>
    </div>
  );
}