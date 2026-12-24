import { prisma } from "@/lib/prisma";
import { NotifySubscribers } from "./notify-subscribers";

export default async function SubscribersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const productId = typeof sp.product === "string" ? sp.product : "";
  const [total, rows, products] = await Promise.all([
    prisma.subscriber.count(),
    prisma.subscriber.findMany({ orderBy: { createdAt: "desc" }, take: 500 }),
    prisma.product.findMany({ where: { isPublished: true }, orderBy: { createdAt: "desc" }, select: { id: true, title: true, slug: true, price: true, brand: { select: { name: true } } } }),
  ]);
  return (
    <NotifySubscribers
      total={total}
      subscribers={rows.map((s) => ({ id: s.id, whatsapp: (s as { whatsapp?: string }).whatsapp ?? s.email ?? "", email: s.email, createdAt: s.createdAt.toISOString() }))}
      products={products.map((p) => ({ id: p.id, title: p.title, slug: p.slug, price: p.price, brand: p.brand.name }))}
      initialProductId={productId}
    />
  );
}
