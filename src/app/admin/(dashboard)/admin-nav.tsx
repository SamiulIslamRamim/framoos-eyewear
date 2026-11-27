"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/admin", label: "Inventory" },
  { href: "/admin/products/new", label: "Add Product" },
  { href: "/admin/json", label: "JSON Export" },
];

export function AdminNav() {
  const path = usePathname();
  return (
    <nav className="flex gap-1 rounded-xl border border-dark-border bg-dark-surface p-1">
      {TABS.map((t) => (
        <Link key={t.href} href={t.href}
          className={cn("rounded-lg px-4 py-2 text-xs font-bold text-gray-400 transition hover:text-white",
            path === t.href && "bg-neon text-black hover:text-black")}>
          {t.label}
        </Link>
      ))}
    </nav>
  );
}