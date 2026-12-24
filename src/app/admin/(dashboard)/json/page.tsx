import { prisma } from "@/lib/prisma";
import { productToInput, toPayload } from "@/lib/product-mappers";
import Link from "next/link";

export default async function JsonPage() {
  const rows = await prisma.product.findMany({ include: { brand: true, materials: true, variants: { include: { images: { orderBy: { position: "asc" } } }, orderBy: { position: "asc" } }, images: { orderBy: { position: "asc" } } }, orderBy: { createdAt: "desc" } });
  const json = JSON.stringify(rows.map((p) => toPayload(productToInput(p), p.id)), null, 2);
  return (
    <div className="rounded-xl border border-dark-border bg-dark-card p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-bold">Full Catalog JSON Export</h2>
        <Link href="/api/admin/products/export" className="text-xs font-bold text-neon">DOWNLOAD .JSON</Link>
      </div>
      <pre className="max-h-[70vh] overflow-auto rounded-lg bg-black p-4 font-mono text-xs text-neon">{json}</pre>
    </div>
  );
}