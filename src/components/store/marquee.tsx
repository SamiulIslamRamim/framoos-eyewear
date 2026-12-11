import { SITE } from "@/lib/config";
import { taka } from "@/lib/format";

export function Marquee() {
  const items = [
    ["⚡ PREMIUM HARD BOX ", "text-accent-neon"],
    ["TESTING KIT WHEN YOU PURCHASE LENS", "text-accent-pink"],
    ["FREE GLASS CLEANER", "text-accent-lime"],
  ] as const;

  const row = (
    <div className="flex shrink-0 items-center gap-8 pr-8 font-bold uppercase tracking-wider">
      {items.map(([t, c]) => (
        <span key={t} className="inline-flex shrink-0 items-center gap-8">
          <span>{t}</span>
          <span className={c}>•</span>
        </span>
      ))}
    </div>
  );

  return (
    <div className="overflow-hidden bg-brand-dark py-2.5 font-mono text-[11px] text-white">
      <div className="flex w-max animate-marquee whitespace-nowrap">
        {row}
        {row}
        {row}
        {row}
        {row}
        {row}
      </div>
    </div>
  );
}