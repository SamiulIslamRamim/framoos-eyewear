import { cn } from "@/lib/utils";

const STYLE: Record<string, string> = {
  PENDING: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  CONFIRMED: "border-sky-500/40 bg-sky-500/10 text-sky-300",
  SHIPPED: "border-violet-500/40 bg-violet-500/10 text-violet-300",
  DELIVERED: "border-neon/40 bg-neon/10 text-neon",
  CANCELLED: "border-red-500/40 bg-red-500/10 text-red-300",
};

export function StatusBadge({ status }: { status: string }) {
  return <span className={cn("rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold", STYLE[status])}>{status}</span>;
}