import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { LoginForm } from "./login-form";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  if (await getSession()) redirect("/admin");
  const { next } = await searchParams;
  const redirectTo = typeof next === "string" ? next : undefined;
  return (
    <main className="grid min-h-screen place-items-center px-4">
      <div className="w-full max-w-sm rounded-2xl border border-dark-border bg-dark-card p-8 shadow-[0_0_30px_rgba(0,255,102,0.12)]">
        <p className="font-mono text-xs tracking-widest text-neon">SYSTEM ONLINE</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight">FRAMOOS // Admin Portal</h1>
        <p className="mb-6 mt-1 text-sm text-muted-foreground">Authorized personnel only.</p>
        <LoginForm next={redirectTo} />
      </div>
    </main>
  );
}