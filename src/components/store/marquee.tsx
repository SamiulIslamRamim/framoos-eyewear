import { SITE } from "@/lib/config";
import { taka } from "@/lib/format";

export function Marquee() {
  const items = [
    ["⚡ FREE DELIVERY ON ORDERS " + taka(SITE.freeShippingThreshold) + "+", "text-accent-neon"],
    [`HOME TRY-ON: UP TO ${SITE.tryOnMax} FRAMES, PAY ONLY ${taka(SITE.tryOnFee)} DELIVERY`, "text-accent-blue"],
    ["100% UV400 OPTICAL GRADE PROTECTION", "text-accent-pink"],
    ["30-DAY MONEY-BACK GUARANTEE", "text-accent-lime"],
  ] as const;
  const row = (
    <div className="flex w-1/2 items-center justify-around gap-8 font-bold uppercase tracking-wider">
      {items.map(([t, c]) => (<span key={t} className="contents"><span>{t}</span><span className={c}>•</span></span>))}
    </div>
  );
  return (
    <div className="overflow-hidden bg-brand-dark px-4 py-2.5 font-mono text-[11px] text-white">
      <div className="flex w-[200%] animate-marquee whitespace-nowrap">{row}{row}</div>
    </div>
  );
}