import { Suspense } from "react";
import { requireAdminPage } from "@/lib/session";
import { LogoutButton } from "./logout-button";
import { AdminNav } from "./admin-nav";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const s = await requireAdminPage();
  return (
    <div>
      <header className="flex items-center justify-between border-b border-dark-border bg-dark-surface px-6 py-3">
        <span className="font-extrabold tracking-tight">OPTIX <span className="text-neon">/</span> Admin</span>
        <div className="flex items-center gap-4 text-sm">
          <span className="font-mono text-xs text-muted-foreground">{s.email}</span>
          <LogoutButton />
        </div>
      </header>
      <main className="mx-auto max-w-7xl p-6">
      <Suspense fallback={<div className="h-[42px]" />}><AdminNav /></Suspense> {children}</main>
    </div>
  );
}