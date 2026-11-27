import { prisma } from "@/lib/prisma";
import { ProductForm } from "../product-form";

export default async function NewProduct() {
  const brands = (await prisma.brand.findMany({ orderBy: { name: "asc" } })).map((b) => b.name);
  return <ProductForm brands={brands} />;
}