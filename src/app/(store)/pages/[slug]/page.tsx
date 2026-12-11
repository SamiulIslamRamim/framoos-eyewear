import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PAGES } from "@/lib/pages";

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(PAGES).map((slug) => ({ slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const d = PAGES[(await params).slug];
  return d ? { title: `${d.title} — FRAMOOS°` } : {};
}

export default async function InfoPage({ params }: { params: Promise<{ slug: string }> }) {
  const d = PAGES[(await params).slug];
  if (!d) notFound();
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <p className="font-mono text-xs font-bold uppercase tracking-widest text-accent-neon">Updated {d.updated}</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{d.title.toUpperCase()}</h1>
      {d.intro && <p className="mt-4 text-brand-muted">{d.intro}</p>}
      <div className="mt-10 space-y-8">
        {d.sections.map((s) => (
          <section key={s.h} className="space-y-3">
            <h2 className="text-lg font-extrabold">{s.h}</h2>
            {s.p.map((t, i) => <p key={i} className="text-sm leading-relaxed text-brand-muted">{t}</p>)}
          </section>
        ))}
      </div>
    </article>
  );
}