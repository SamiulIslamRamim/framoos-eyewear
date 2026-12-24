"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  FileText,
  Glasses,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  PackagePlus,
  ScrollText,
  ShoppingBag,
  Tags,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/admin", label: "Inventory", icon: LayoutDashboard, exact: true },
  { href: "/admin/products/new", label: "Add Product", icon: PackagePlus },
  { href: "/admin/options", label: "Brands & Materials", icon: Tags },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/prescriptions", label: "Prescriptions", icon: Glasses },
  { href: "/admin/messages", label: "Messages", icon: Mail },
  { href: "/admin/subscribers", label: "Subscribers", icon: Users },
  { href: "/admin/documents", label: "Documents", icon: FileText },
  { href: "/admin/json", label: "JSON Export", icon: ScrollText },
];

export function AdminNav({
  badges,
  email,
}: {
  badges: Record<string, number>;
  email: string;
}) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function logout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  const nav = (
    <div className="flex h-full flex-col">
      <div className="border-b border-dark-border px-4 py-4">
        <p className="text-base font-extrabold tracking-tight">
          FRAMOOS <span className="text-neon">--</span> <span className="text-gray-300">Admin</span>
        </p>
        <p className="mt-1 truncate font-mono text-[11px] text-muted-foreground">{email}</p>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {TABS.map((t) => {
          const active = t.exact ? path === t.href : path.startsWith(t.href);
          const n = badges[t.href] ?? 0;
          const Icon = t.icon;
          return (
            <Link
              key={t.href}
              href={t.href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-gray-400 transition hover:bg-white/5 hover:text-white",
                active && "bg-neon text-black hover:bg-neon hover:text-black"
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span className="min-w-0 flex-1 truncate">{t.label}</span>
              {n > 0 && (
                <span className={cn("rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold", active ? "bg-black text-neon" : "bg-red-500 text-white")}>
                  {n}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-dark-border p-3">
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-gray-400 transition hover:bg-white/5 hover:text-white"
        >
          <LogOut className="size-4" />
          Log out
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-dark-border bg-dark-surface/95 px-4 py-3 backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex size-10 items-center justify-center rounded-xl border border-dark-border text-gray-200 hover:bg-white/5"
          aria-label="Open menu"
        >
          <Menu className="size-5" />
        </button>
        <span className="text-sm font-extrabold tracking-tight">
          FRAMOOS <span className="text-neon">--</span> Admin
        </span>
        <div className="size-10" aria-hidden="true" />
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-black/60"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 flex w-[min(20rem,calc(100vw-3rem))] flex-col border-r border-dark-border bg-dark-surface shadow-2xl">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute right-3 top-3 inline-flex size-9 items-center justify-center rounded-lg text-gray-400 hover:bg-white/5 hover:text-white"
              aria-label="Close menu"
            >
              <X className="size-5" />
            </button>
            {nav}
          </aside>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-72 lg:flex-col lg:border-r lg:border-dark-border lg:bg-dark-surface">
        {nav}
      </aside>
    </>
  );
}
