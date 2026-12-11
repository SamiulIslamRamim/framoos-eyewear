import type { ProductDetail } from "@/lib/catalog";
import { cn } from "@/lib/utils";

const ICONS: Record<string, React.ReactNode> = {
  lens: <svg className="h-6 w-12" viewBox="0 0 50 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="5" y="4" width="40" height="16" rx="4" strokeDasharray="2 2" /><path d="M8 12H42M8 12l4-3M8 12l4 3M42 12l-4-3M42 12l-4 3" /></svg>,
  height: <svg className="h-10 w-8" viewBox="0 0 24 40" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="5" width="18" height="30" rx="4" strokeDasharray="2 2" /><path d="M12 8V32M12 8l-3 4M12 8l3 4M12 32l-3-4M12 32l3-4" /></svg>,
  bridge: <svg className="h-6 w-12" viewBox="0 0 50 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 16Q25 4 40 16" /><path d="M18 14H32" strokeDasharray="2 2" /></svg>,
  arm: <svg className="h-6 w-12" viewBox="0 0 50 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M5 6H35Q45 6 45 18" /><path d="M5 12H35" strokeDasharray="2 2" /></svg>,
  frame: <svg className="h-6 w-12" viewBox="0 0 50 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="2" y="8" width="18" height="12" rx="2" /><rect x="30" y="8" width="18" height="12" rx="2" /><path d="M20 12H30M2 4H48" strokeDasharray="2 2" /></svg>,
};

export function Measurements({ p }: { p: ProductDetail }) {
  const tiles = [
    ["lens", "Lens Width", `${p.lensWidth} mm`], ["height", "Lens Height", `${p.lensHeight} mm`],
    ["bridge", "Bridge", `${p.bridge} mm`], ["arm", "Arm Length", `${p.temple} mm`],
    ["frame", "Frame Width", `${p.frameWidth} mm`],
  ];
  const row = (k: string, v?: string) => v ? <p><span className="font-bold text-brand-dark">{k}:</span> {v}</p> : null;

  return (
    <section className="mt-16 space-y-12 border-t border-brand-border pt-12">
      <div className="space-y-6 rounded-3xl border border-brand-border bg-brand-offwhite/60 p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-extrabold uppercase sm:text-2xl">Frame Measurements</h2>
            <p className="text-xs text-brand-muted">Refer to the measurements below for accurate framing size fit.</p>
          </div>
          <span className="inline-block rounded-md bg-brand-dark px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-widest text-white">DETECTED SIZE: {p.fit.replace(" FIT", "")}</span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {tiles.map(([k, label, val]) => (
            <div key={k} className={cn("space-y-2 rounded-2xl border bg-white p-4 text-center", k === "bridge" ? "border-2 border-brand-dark shadow-sm" : "border-brand-border")}>
              <div className="flex h-10 items-center justify-center text-brand-dark">{ICONS[k]}</div>
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-brand-muted">{label}</p>
              <p className="text-base font-extrabold">{val}</p>
            </div>
          ))}
          <div className="space-y-2 rounded-2xl border border-brand-border bg-white p-4 text-center">
            <div className="flex h-10 items-center justify-center"><span className="rounded border border-brand-border px-1.5 py-0.5 font-mono text-[10px] font-bold text-brand-muted">{p.stamp}</span></div>
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-brand-muted">Temple Print</p>
            <p className="text-sm font-extrabold">{p.stamp}</p>
          </div>
        </div>
        <div className="space-y-2 text-sm leading-relaxed text-brand-muted">
          <p><span className="font-extrabold text-brand-dark">Frame Name:</span> FRAMOOS° {p.title}</p>
          {row("Model", p.sku)}{row("Size", p.fit.replace("FIT", "Fit").replace(/^./, (c) => c) )}
          <p><span className="font-bold text-brand-dark">Measurements:</span> Lens Width: {p.lensWidth}mm | Lens Height: {p.lensHeight}mm | Bridge: {p.bridge}mm | Temple: {p.temple}mm | Frame Width: {p.frameWidth}mm</p>
          {row("Frame Material", p.material)}{row("Lens", p.lensCoating)}{row("Hinge", p.hinge)}{row("Weight", p.weight)}
          {row("Best for", p.faceMatch)}
          {p.description && <p className="pt-2">{p.description}</p>}
        </div>
      </div>
    </section>
  );
}