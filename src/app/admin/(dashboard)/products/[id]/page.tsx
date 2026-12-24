import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { productToInput } from "@/lib/product-mappers";
import { ProductForm } from "../product-form";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [p, brands, materials] = await Promise.all([
    prisma.product.findUnique({ where: { id }, include: { brand: true, materials: true, variants: { include: { images: { orderBy: { position: "asc" } } }, orderBy: { position: "asc" } }, images: { orderBy: { position: "asc" } } } }),
    prisma.brand.findMany({ orderBy: { name: "asc" }, select: { name: true, slug: true, active: true } }),
    prisma.material.findMany({ orderBy: { name: "asc" }, select: { name: true, slug: true, active: true } }),
  ]);
  if (!p) notFound();
  return <ProductForm id={p.id} brands={brands} materials={materials} initial={productToInput(p)} />;
}