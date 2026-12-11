import { prisma } from "@/lib/prisma";
import { ProductForm } from "../product-form";

export default async function NewProduct() {
  const [brands, materials] = await Promise.all([
    prisma.brand.findMany({ orderBy: { name: "asc" }, select: { name: true, slug: true, active: true } }),
    prisma.material.findMany({ orderBy: { name: "asc" }, select: { name: true, slug: true, active: true } }),
  ]);
  return <ProductForm brands={brands} materials={materials} />;
}