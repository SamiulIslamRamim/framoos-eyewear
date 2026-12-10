"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function HandledToggle({ url, handled }: { url: string; handled: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  async function toggle() {
    const r = await fetch(url, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ handled: !handled }) });
    if (!r.ok) return toast.error("Update failed");
    start(() => router.refresh());
  }
  return (
    <Button size="sm" variant={handled ? "outline" : "default"} disabled={pending} onClick={toggle}
      className={handled ? "border-dark-border bg-transparent" : "font-bold"}>
      {handled ? "Reopen" : "Mark handled"}
    </Button>
  );
}