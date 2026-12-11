import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/session";
import { AdminNav } from "./admin-nav";
import { LogoutButton } from "./logout-button";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const s = await requireAdminPage();
  const [orders, rx, msgs] = await Promise.all([
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.prescription.count({ where: { handled: false } }),
    prisma.contactMessage.count({ where: { handled: false } }),
  ]);
  return (
    <div>
      <header className="flex items-center justify-between border-b border-dark-border bg-dark-surface px-6 py-3">
        <span className="font-extrabold tracking-tight">FRAMOOS <span className="text-neon">--</span> Admin</span>
        <div className="flex items-center gap-4 text-sm">
          <span className="font-mono text-xs text-muted-foreground">{s.email}</span>
          <LogoutButton />
        </div>
      </header>
      <main className="mx-auto max-w-7xl space-y-6 p-6">
        <AdminNav badges={{ "/admin/orders": orders, "/admin/prescriptions": rx, "/admin/messages": msgs }} />
        {children}
      </main>
    </div>
  );
}