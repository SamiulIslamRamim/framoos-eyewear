"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ACTION_LABEL, NEXT, type Status } from "@/lib/order-status";

export function OrderActions({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const options = NEXT[status as Status] ?? [];

  async function go(to: Status) {
    if (to === "CANCELLED" && !confirm("Cancel this order? Stock will be returned to inventory.")) return;
    setBusy(true);
    const r = await fetch(`/api/admin/orders/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: to }) });
    setBusy(false);
    if (!r.ok) return toast.error((await r.json().catch(() => null))?.error ?? "Update failed");
    toast.success(`Order marked ${to.toLowerCase()}`);
    router.refresh();
  }

  if (!options.length) return <span className="font-mono text-xs text-muted-foreground">No further actions</span>;
  return (
    <div className="flex gap-2">
      {options.map((s) => (
        <Button key={s} disabled={busy} onClick={() => go(s)} variant={s === "CANCELLED" ? "outline" : "default"}
          className={s === "CANCELLED" ? "border-red-500/50 bg-transparent text-red-400 hover:bg-red-500/10" : "font-bold"}>
          {ACTION_LABEL[s]}
        </Button>
      ))}
    </div>
  );
}