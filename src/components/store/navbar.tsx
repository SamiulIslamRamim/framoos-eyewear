"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Heart, Menu, Search, ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCart } from "@/stores/cart";
import { useWishlist } from "@/stores/wishlist";
import { useUI } from "@/stores/ui";
import fLogo from "@/img/f.png";
import framoosLogo from "@/img/framoos.png";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/catalog?collection=new", label: "New Arrivals" },
  { href: "/catalog?collection=best", label: "Best Sellers" },
  { href: "/#about", label: "About Us" },
  { href: "/#contact", label: "Contact" },
];

export function Navbar() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const set = useUI((s) => s.set);
  const cartCount = useCart((s) => s.items.reduce((n, i) => n + i.qty, 0));
  const wishCount = useWishlist((s) => s.items.length);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); set({ searchOpen: true }); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [set]);

  const icon = "relative rounded-full border border-brand-border bg-brand-offwhite p-2.5 text-brand-dark transition hover:bg-brand-gray";
  const badge = "absolute -right-1 -top-1 grid size-4 place-items-center rounded-full font-mono text-[10px] font-bold text-white";

  return (
    <header className="glass-nav sticky top-0 z-40 border-b border-brand-border">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:h-20 sm:px-6 lg:px-8">
        <Link href="/" className="group flex min-w-0 items-center gap-2 sm:gap-3">
          <div className="shrink-0 rounded-2xl bg-brand-dark p-1.5 sm:rounded-3xl sm:p-2">
            <Image
              src={fLogo}
              alt="FRAMOOS logo"
              className="size-8 object-contain transition group-hover:rotate-6 group-hover:scale-105 sm:size-10"
            />
          </div>
          <div className="flex min-w-0 flex-col">
            <Image
              src={framoosLogo}
              alt="FRAMOOS"
              className="h-5 w-auto max-w-[120px] object-contain sm:h-7 sm:max-w-none"
            />
            <span className="-mt-0.5 hidden font-mono text-[10px] font-bold uppercase tracking-widest text-brand-muted pl-0.5 min-[380px]:block">eyewear for you</span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 rounded-full border border-brand-border bg-brand-gray p-1.5 font-mono text-xs font-semibold md:flex">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href}
              className={cn("rounded-full px-4 py-2 text-brand-muted transition hover:text-brand-dark",
                l.href === "/" && path === "/" && "bg-white text-brand-dark shadow-sm")}>
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2.5">
          <button onClick={() => set({ searchOpen: true })}
            className="hidden items-center gap-2 rounded-full border border-brand-border bg-brand-offwhite px-4 py-2 text-xs text-brand-muted transition hover:bg-brand-gray sm:flex">
            <Search className="size-4 text-brand-dark" /> Search frames...
            <kbd className="rounded border border-brand-border bg-white px-1.5 py-0.5 text-[10px] font-bold text-brand-dark">⌘K</kbd>
          </button>
          <button onClick={() => set({ searchOpen: true })} className={cn(icon, "p-2 sm:hidden sm:p-2.5")} title="Search" aria-label="Search">
            <Search className="size-4" />
          </button>
          <button onClick={() => set({ wishlistOpen: true })} className={cn(icon, "p-2 sm:p-2.5")} title="Favorites" aria-label="Favorites">
            <Heart className="size-4" />
            {wishCount > 0 && <span className={cn(badge, "bg-accent-pink")}>{wishCount}</span>}
          </button>
          <button onClick={() => set({ cartOpen: true })}
            className="flex items-center gap-1 rounded-full bg-brand-dark px-2.5 py-2 font-mono text-xs font-bold uppercase tracking-wider text-white transition hover:bg-black sm:gap-2 sm:px-5 sm:py-2.5">
            <ShoppingBag className="size-4 text-accent-lime" />
            <span className="hidden sm:inline">Bag</span>
            <span className="rounded-full bg-accent-neon px-1.5 py-0.5 text-[10px] font-extrabold sm:px-2 sm:text-[11px]">{cartCount}</span>
          </button>
          <button onClick={() => setOpen(!open)} className="rounded-2xl border border-brand-border bg-brand-gray p-2 md:hidden sm:p-2.5" aria-label="Menu">
            <Menu className="size-5" />
          </button>
        </div>
      </div>
      {open && (
        <div className="space-y-1 border-t border-brand-border bg-white px-6 py-4 font-mono text-xs font-bold md:hidden">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="block py-2 text-brand-dark">{l.label}</Link>
          ))}
        </div>
      )}
    </header>
  );
}