"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { taka } from "@/lib/format";

type Row = {
  id: string; title: string; sku: string; brand: string; price: number; inStock: boolean;
  isNew: boolean; isBestSeller: boolean; isFeatured: boolean; thumb: string;
};

export function InventoryTable({ rows }: { rows: Row[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const shown = rows.filter((r) => `${r.title} ${r.sku} ${r.brand}`.toLowerCase().includes(q.toLowerCase()));

  async function remove(r: Row) {
    if (!confirm(`Delete "${r.title}"? This cannot be undone.`)) return;
    const res = await fetch(`/api/admin/products/${r.id}`, { method: "DELETE" });
    if (!res.ok) return toast.error((await res.json().catch(() => null))?.error ?? "Delete failed");
    toast.success("Product deleted");
    router.refresh();
  }

  return (
    <div className="space-y-3">
      <Input
        placeholder="Search by name, SKU or brand..."
        value={q}
        onChange={(e) => setQ(e.target.value)}
        className="w-full border-dark-border bg-dark-surface sm:max-w-sm"
      />

      {/* Mobile cards */}
      <div className="space-y-3 md:hidden">
        {shown.map((r) => (
          <div key={r.id} className="rounded-xl border border-dark-border bg-dark-card p-4">
            <div className="flex gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {r.thumb ? (
                <img src={r.thumb} alt="" className="size-16 shrink-0 rounded-lg bg-dark-surface object-cover" />
              ) : (
                <div className="size-16 shrink-0 rounded-lg bg-dark-surface" />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{r.title}</p>
                    <p className="truncate font-mono text-xs text-muted-foreground">{r.sku}</p>
                  </div>
                  <span className="shrink-0 font-mono text-sm font-semibold">{taka(r.price)}</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{r.brand}</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {r.isNew && <Badge variant="secondary">NEW</Badge>}
                  {r.isBestSeller && <Badge variant="secondary">BEST</Badge>}
                  {r.isFeatured && <Badge variant="secondary">FEATURED</Badge>}
                  <Badge variant={r.inStock ? "default" : "destructive"}>{r.inStock ? "IN STOCK" : "OUT"}</Badge>
                </div>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              <Button asChild size="sm" variant="outline" className="w-full border-dark-border bg-transparent px-2 text-xs">
                <Link href={`/admin/subscribers?product=${r.id}`}>Notify</Link>
              </Button>
              <Button asChild size="sm" variant="outline" className="w-full border-dark-border bg-transparent px-2 text-xs">
                <Link href={`/admin/products/${r.id}`}>Edit</Link>
              </Button>
              <Button size="sm" variant="ghost" className="w-full px-2 text-xs text-red-400" onClick={() => remove(r)}>
                Delete
              </Button>
            </div>
          </div>
        ))}
        {!shown.length && (
          <div className="rounded-xl border border-dark-border bg-dark-card px-4 py-10 text-center text-sm text-muted-foreground">No products yet.</div>
        )}
      </div>

      {/* Desktop table */}
      <div className="hidden overflow-x-auto rounded-xl border border-dark-border bg-dark-card md:block">
        <table className="w-full text-sm">
          <thead className="border-b border-dark-border font-mono text-[10px] tracking-widest text-muted-foreground">
            <tr>{["", "PRODUCT", "BRAND", "PRICE", "STATUS", ""].map((h, i) => <th key={i} className="px-4 py-3 text-left font-medium">{h}</th>)}</tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.id} className="border-b border-dark-border/60 last:border-0 hover:bg-dark-hover">
                <td className="w-16 px-4 py-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {r.thumb ? <img src={r.thumb} alt="" className="size-10 rounded-md object-cover" /> : <div className="size-10 rounded-md bg-dark-surface" />}
                </td>
                <td className="px-4 py-2"><div className="font-semibold">{r.title}</div><div className="font-mono text-xs text-muted-foreground">{r.sku}</div></td>
                <td className="px-4 py-2">{r.brand}</td>
                <td className="px-4 py-2 font-mono">{taka(r.price)}</td>
                <td className="space-x-1 px-4 py-2">
                  {r.isNew && <Badge variant="secondary">NEW</Badge>}
                  {r.isBestSeller && <Badge variant="secondary">BEST</Badge>}
                  {r.isFeatured && <Badge variant="secondary">FEATURED</Badge>}
                  <Badge variant={r.inStock ? "default" : "destructive"}>{r.inStock ? "IN STOCK" : "OUT"}</Badge>
                </td>
                <td className="space-x-2 px-4 py-2 text-right">
                  <Button asChild size="sm" variant="outline" className="border-dark-border bg-transparent"><Link href={`/admin/subscribers?product=${r.id}`}>Notify</Link></Button>
                  <Button asChild size="sm" variant="outline" className="border-dark-border bg-transparent"><Link href={`/admin/products/${r.id}`}>Edit</Link></Button>
                  <Button size="sm" variant="ghost" className="text-red-400" onClick={() => remove(r)}>Delete</Button>
                </td>
              </tr>
            ))}
            {!shown.length && <tr><td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">No products yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
