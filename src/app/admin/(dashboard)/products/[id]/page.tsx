import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { productToInput } from "@/lib/product-mappers";
import { ProductForm } from "../product-form";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [p, brands] = await Promise.all([
    prisma.product.findUnique({ where: { id }, include: { brand: true, variants: true, images: true } }),
    prisma.brand.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!p) notFound();
  return <ProductForm id={p.id} brands={brands.map((b) => b.name)} initial={productToInput(p)} />;
}