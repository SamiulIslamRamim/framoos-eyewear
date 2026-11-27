"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Glasses, Heart, Menu, Search, ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCart } from "@/stores/cart";
import { useTray } from "@/stores/tray";
import { useWishlist } from "@/stores/wishlist";
import { useUI } from "@/stores/ui";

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
  const trayCount = useTray((s) => s.items.length);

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
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-2xl bg-brand-dark font-mono text-xl font-extrabold text-white transition group-hover:rotate-6 group-hover:scale-105">O°</div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-2xl font-extrabold tracking-tighter">OPTIX<span className="text-accent-neon">°</span></span>
              <span className="rounded-full bg-brand-dark px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-white">S26 DROP</span>
            </div>
            <span className="-mt-1 font-mono text-[9px] font-bold uppercase tracking-widest text-brand-muted">Streetwear Optical</span>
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

        <div className="flex items-center gap-2.5">
          <button onClick={() => set({ searchOpen: true })}
            className="hidden items-center gap-2 rounded-full border border-brand-border bg-brand-offwhite px-4 py-2 text-xs text-brand-muted transition hover:bg-brand-gray sm:flex">
            <Search className="size-4 text-brand-dark" /> Search frames...
            <kbd className="rounded border border-brand-border bg-white px-1.5 py-0.5 text-[10px] font-bold text-brand-dark">⌘K</kbd>
          </button>
          <button onClick={() => set({ trayOpen: true })} className={icon} title="Home Try-On tray" aria-label="Home Try-On tray">
            <Glasses className="size-4" />
            {trayCount > 0 && <span className={cn(badge, "bg-accent-blue")}>{trayCount}</span>}
          </button>
          <button onClick={() => set({ wishlistOpen: true })} className={icon} title="Favorites" aria-label="Favorites">
            <Heart className="size-4" />
            {wishCount > 0 && <span className={cn(badge, "bg-accent-pink")}>{wishCount}</span>}
          </button>
          <button onClick={() => set({ cartOpen: true })}
            className="flex items-center gap-2 rounded-full bg-brand-dark px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-white transition hover:bg-black">
            <ShoppingBag className="size-4 text-accent-lime" />
            <span className="hidden sm:inline">Bag</span>
            <span className="rounded-full bg-accent-neon px-2 py-0.5 text-[11px] font-extrabold">{cartCount}</span>
          </button>
          <button onClick={() => setOpen(!open)} className="rounded-2xl border border-brand-border bg-brand-gray p-2.5 md:hidden" aria-label="Menu">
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