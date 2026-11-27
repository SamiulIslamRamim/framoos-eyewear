import { getHomeData } from "@/lib/catalog";
import { Spotlight } from "@/components/store/spotlight";
import { CuratedCatalog } from "@/components/store/curated-catalog";
import { GlassesCanvas } from "@/components/store/glasses-canvas";
import { ContactSection } from "@/components/store/contact-section";

export const revalidate = 60;

export default async function Home() {
  const { spotlight, grid } = await getHomeData();
  return (
    <>
      {spotlight.length > 0 && <Spotlight products={spotlight} />}
      <CuratedCatalog products={grid} />

      <section className="relative overflow-hidden border-t border-brand-dark bg-brand-dark py-16 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-4 font-mono lg:col-span-5">
            <span className="inline-block rounded-full border border-accent-neon/40 bg-accent-neon/20 px-3 py-1 text-xs font-bold uppercase text-accent-neon">Optical Precision</span>
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">ENGINEERED LIGHT REFRACTION & FIT</h2>
            <p className="font-sans text-xs leading-relaxed text-brand-muted">Every OPTIX° frame is crafted with ultra-light Japanese titanium and photo-precision lens geometry for zero face pressure and 100% UV protection.</p>
            <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3"><span className="block text-lg font-bold text-accent-lime">0.02mm</span><span className="text-[10px] text-gray-400">Frame Tolerance</span></div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3"><span className="block text-lg font-bold text-accent-cyan">100%</span><span className="text-[10px] text-gray-400">Blue-light Filtration</span></div>
            </div>
          </div>
          <div className="relative flex min-h-[320px] items-center justify-center rounded-3xl border border-white/10 bg-black/40 p-6 lg:col-span-7">
            <GlassesCanvas />
            <div className="pointer-events-none absolute inset-x-6 bottom-4 flex justify-between font-mono text-[10px] text-gray-400">
              <span>OPTIX° RADAR SIMULATOR</span><span className="animate-pulse font-bold text-accent-lime">● LIVE VECTOR LOOP</span>
            </div>
          </div>
        </div>
      </section>

      <section id="about" className="border-t border-brand-border bg-brand-offwhite py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl space-y-4 text-center">
            <span className="block font-mono text-xs font-bold uppercase tracking-widest text-accent-neon">About OPTIX°</span>
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">REDEFINING NEXT-GEN EYEWEAR</h2>
            <p className="text-sm font-medium leading-relaxed text-brand-muted sm:text-base">Founded in 2026, OPTIX° bridges high-fashion streetwear aesthetics with digital ergonomics. We build ultra-lightweight optical frames designed for modern creators, developers and trendsetters.</p>
          </div>
          <div className="mt-12 grid gap-6 font-mono md:grid-cols-3">
            {[
              ["01", "Japanese Featherlight Titanium", "Crafted with grade-5 titanium to reduce nose-bridge strain for all-day wear."],
              ["02", "Anti-Blue Optical Coating", "99.8% filtration against harsh screen glare and digital eye fatigue."],
              ["03", "Limited Batch Releases", "Exclusive micro-drops to ensure maximum quality control and uniqueness."],
            ].map(([n, t, d]) => (
              <div key={n} className="space-y-2 rounded-3xl border border-brand-border bg-white p-6 shadow-sm">
                <div className="grid size-10 place-items-center rounded-2xl bg-brand-gray font-bold">{n}</div>
                <h3 className="text-sm font-bold">{t}</h3><p className="font-sans text-xs text-brand-muted">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ContactSection />
    </>
  );
}