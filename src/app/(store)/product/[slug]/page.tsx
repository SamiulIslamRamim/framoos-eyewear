import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getLensOptions, getProductBySlug, getRelated } from "@/lib/catalog";
import { PdpMain } from "@/components/store/pdp-main";
import { LensGuide } from "@/components/store/lens-guide";
import { PrescriptionForm } from "@/components/store/prescription-form";
import { Measurements } from "@/components/store/measurements";
import { ProductCard } from "@/components/store/product-card";

export const revalidate = 60;
type Ctx = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Ctx): Promise<Metadata> {
  const p = await getProductBySlug((await params).slug);
  return p ? { title: `${p.title} — FRAMOOS°`, description: p.description.slice(0, 155) } : {};
}

export default async function ProductPage({ params }: Ctx) {
  const p = await getProductBySlug((await params).slug);
  if (!p) notFound();
  const [lens, related] = await Promise.all([getLensOptions(), getRelated(p.id, p.brand)]);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
      <nav className="py-4 text-xs font-medium text-brand-muted">
        <Link href="/" className="hover:text-brand-dark">Home</Link> /{" "}
        <Link href="/catalog" className="hover:text-brand-dark">Eyewear Frames</Link> /{" "}
        <span className="font-semibold text-brand-dark">{p.title}</span>
      </nav>

      <PdpMain p={p}>
        <LensGuide data={lens} />
        <PrescriptionForm productId={p.id} />
      </PdpMain>

      <Measurements p={p} />

      {related.length > 0 && (
        <section className="mt-20 border-t border-brand-border pt-12">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-accent-neon">Curated Recommendations</span>
              <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">You Might Also Like</h2>
            </div>
            <Link href="/catalog" className="font-mono text-xs font-bold hover:text-accent-neon">View all →</Link>
          </div>
          <div className="flex snap-x gap-6 overflow-x-auto pb-4">
            {related.map((r) => <div key={r.id} className="w-[300px] shrink-0 snap-start"><ProductCard p={r} /></div>)}
          </div>
        </section>
      )}
    </div>
  );
}