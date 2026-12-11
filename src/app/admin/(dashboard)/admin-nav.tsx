"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/admin", label: "Inventory", exact: true },
  { href: "/admin/products/new", label: "Add Product" },
  { href: "/admin/options", label: "Brands & Materials" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/prescriptions", label: "Prescriptions" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/subscribers", label: "Subscribers" },
  { href: "/admin/json", label: "JSON Export" },
];

export function AdminNav({ badges }: { badges: Record<string, number> }) {
  const path = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto rounded-xl border border-dark-border bg-dark-surface p-1">
      {TABS.map((t) => {
        const active = t.exact ? path === t.href : path.startsWith(t.href);
        const n = badges[t.href] ?? 0;
        return (
          <Link key={t.href} href={t.href}
            className={cn("flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-bold text-gray-400 transition hover:text-white",
              active && "bg-neon text-black hover:text-black")}>
            {t.label}
            {n > 0 && <span className={cn("rounded-full px-1.5 py-0.5 font-mono text-[10px]", active ? "bg-black text-neon" : "bg-red-500 text-white")}>{n}</span>}
          </Link>
        );
      })}
    </nav>
  );
}