import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/session";
import { AdminNav } from "./admin-nav";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const s = await requireAdminPage();
  const [orders, rx, msgs] = await Promise.all([
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.prescription.count({ where: { handled: false } }),
    prisma.contactMessage.count({ where: { handled: false } }),
  ]);

  return (
    <div className="min-h-screen bg-dark-bg">
      <AdminNav
        email={s.email}
        badges={{ "/admin/orders": orders, "/admin/prescriptions": rx, "/admin/messages": msgs }}
      />
      <main className="min-w-0 px-4 py-4 sm:px-6 sm:py-6 lg:pl-[19.5rem] lg:pr-6">
        <div className="mx-auto max-w-7xl space-y-6">{children}</div>
      </main>
    </div>
  );
}
