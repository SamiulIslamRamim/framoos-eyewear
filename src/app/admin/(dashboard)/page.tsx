import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { InventoryTable } from "./inventory-table";

export default async function AdminHome() {
  const [total, swatches, best, featured, pending, lowStock, rows] =
    await Promise.all([
      prisma.product.count(),
      prisma.variant.count(),
      prisma.product.count({ where: { isBestSeller: true } }),
      prisma.product.count({ where: { isFeatured: true } }),
      prisma.order.count({ where: { status: "PENDING" } }),
      prisma.product.count({
        where: { isPublished: true, stockQty: { lte: 3 } },
      }),
      prisma.product.findMany({
      orderBy: { createdAt: "desc" },
      include: { brand: true, variants: { orderBy: { position: "asc" }, take: 1 } },
    }),
    ]);

  const kpis = [
    ["TOTAL PRODUCTS", total],
    ["ACTIVE COLOR SWATCHES", swatches],
    ["BEST SELLERS", best],
    ["FEATURED DROPS", featured],
    ["PENDING ORDERS", pending],
    ["LOW STOCK (<=3)", lowStock],
  ] as const;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2 text-xs font-bold">
          <Link
            href="/"
            target="_blank"
            className="rounded-lg border border-dark-border px-3 py-2 hover:bg-dark-hover"
          >
            Preview Storefront
          </Link>
          <Link
            href="/api/admin/products/export"
            className="rounded-lg border border-dark-border px-3 py-2 hover:bg-dark-hover"
          >
            Export Catalog
          </Link>
        </div>
        <span className="flex items-center gap-2 font-mono text-xs text-neon">
          <span className="size-2 animate-pulse rounded-full bg-neon" /> SYSTEM
          ONLINE
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:gap-4 lg:grid-cols-3 xl:grid-cols-6">
        {kpis.map(([label, v]) => (
          <div
            key={label}
            className="rounded-xl border border-dark-border bg-dark-card p-5"
          >
            <p className="font-mono text-[10px] tracking-widest text-muted-foreground">
              {label}
            </p>
            <p className="mt-2 text-3xl font-extrabold text-neon">{v}</p>
          </div>
        ))}
      </div>

      <InventoryTable
        rows={rows.map((p) => ({
          id: p.id,
          title: p.title,
          sku: p.sku,
          brand: p.brand.name,
          price: p.price,
          inStock: p.inStock,
          isNew: p.isNew,
          isBestSeller: p.isBestSeller,
          isFeatured: p.isFeatured,
          thumb: p.variants[0]?.imageUrl ?? "",
        }))}
      />
    </div>
  );
}
