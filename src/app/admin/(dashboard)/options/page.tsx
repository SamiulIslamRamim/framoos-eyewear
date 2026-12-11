import { prisma } from "@/lib/prisma";
import { OptionsManager } from "./options-manager";

export default async function OptionsPage() {
  const [brands, materials] = await Promise.all([
    prisma.brand.findMany({ orderBy: { name: "asc" } }),
    prisma.material.findMany({ orderBy: { name: "asc" } }),
  ]);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">Brands & Materials</h1>
        <p className="mt-1 text-sm text-muted-foreground">Manage the labels used for product filtering and product setup.</p>
      </div>
      <OptionsManager brands={brands} materials={materials} />
    </div>
  );
}
