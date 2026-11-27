"use client";
import { useState } from "react";
import { Info, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { taka } from "@/lib/format";
import { LENS_POWERS, LENS_TYPES, type LensPriceMap } from "@/lib/lens";

export function LensGuide({ data }: { data: LensPriceMap }) {
  const [t, setT] = useState<string>("WHITE");
  return (
    <div className="space-y-4 rounded-3xl border border-brand-border bg-white p-5">
      <div className="flex items-center justify-between border-b border-brand-border pb-3">
        <div>
          <div className="flex items-center gap-2"><Info className="size-4 text-accent-neon" /><h3 className="text-base font-bold">Lens Price Reference Guide</h3></div>
          <p className="text-xs text-brand-muted">Informational chart to estimate custom prescription lens costs</p>
        </div>
        <span className="rounded-md bg-brand-gray px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider">View Only</span>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {LENS_TYPES.map((x) => (
          <button key={x.key} onClick={() => setT(x.key)}
            className={cn("rounded-xl border p-3 text-xs font-bold transition", t === x.key ? "border-brand-dark bg-brand-dark text-white" : "border-brand-border bg-brand-offwhite hover:bg-brand-gray")}>
            {x.label}
          </button>
        ))}
      </div>
      <div className="space-y-2">
        {LENS_POWERS.map((pw) => {
          const price = data[t]?.[pw.key];
          return (
            <div key={pw.key} className="flex items-center justify-between rounded-xl border border-brand-border bg-brand-offwhite px-4 py-3 text-sm">
              <span className="font-medium">{pw.label}</span>
              <span className="font-mono font-bold">{price == null ? "—" : price === 0 ? "Included" : `+ ${taka(price)}`}</span>
            </div>
          );
        })}
      </div>
      <div className="space-y-1 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
        <div className="flex items-center gap-1.5 font-bold"><TriangleAlert className="size-4 text-amber-600" /> Price Estimation Notice:</div>
        <p className="text-[11px] leading-relaxed text-amber-800">These prices are for estimation only. Final lens pricing may vary based on your exact prescription. Our optical specialist will confirm the final quote with you.</p>
      </div>
    </div>
  );
}