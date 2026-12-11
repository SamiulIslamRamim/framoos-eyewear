"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Item = { id: string; name: string; slug: string; active: boolean };

function Manager({
  title,
  hint,
  items: initial,
  endpoint,
}: {
  title: string;
  hint: string;
  items: Item[];
  endpoint: "/api/admin/brands" | "/api/admin/materials";
}) {
  const [items, setItems] = useState(initial);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  async function add() {
    const v = name.trim();
    if (!v) return;
    setBusy(true);
    const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: v }) });
    setBusy(false);
    const j = await res.json().catch(() => null);
    if (!res.ok) return toast.error(j?.error ?? "Could not add");
    setItems((s) => [...s, j].sort((a, b) => a.name.localeCompare(b.name)));
    setName("");
    toast.success(`${v} added`);
  }

  async function toggle(item: Item) {
    const res = await fetch(`${endpoint}/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !item.active }),
    });
    const j = await res.json().catch(() => null);
    if (!res.ok) return toast.error(j?.error ?? "Update failed");
    setItems((s) => s.map((x) => (x.id === item.id ? j : x)));
  }

  return (
    <section className="space-y-4 rounded-xl border border-dark-border bg-dark-card p-5">
      <div>
        <h2 className="text-sm font-bold">{title}</h2>
        <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      </div>
      <div className="flex gap-2">
        <Input className="border-dark-border bg-dark-surface" placeholder={`New ${title.toLowerCase().slice(0, -1)} name`} value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add())} />
        <Button onClick={add} disabled={busy} className="font-bold">Add</Button>
      </div>
      <div className="space-y-2">
        {items.map((item) => (
          <div key={item.id} className="flex items-center justify-between gap-3 rounded-lg border border-dark-border bg-dark-surface px-4 py-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{item.name}</p>
              <p className="font-mono text-[11px] text-muted-foreground">{item.slug}</p>
            </div>
            <button
              type="button"
              onClick={() => toggle(item)}
              className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition ${item.active ? "bg-neon/15 text-neon" : "bg-white/5 text-gray-400 hover:text-white"}`}
            >
              {item.active ? "Enabled" : "Disabled"}
            </button>
          </div>
        ))}
        {!items.length && <p className="rounded-lg border border-dashed border-dark-border px-4 py-6 text-center text-xs text-muted-foreground">None yet.</p>}
      </div>
    </section>
  );
}

export function OptionsManager({ brands, materials }: { brands: Item[]; materials: Item[] }) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Manager title="Brands" hint="Add brands and enable/disable them. Disabled brands are hidden from store filters." items={brands} endpoint="/api/admin/brands" />
      <Manager title="Materials" hint="Add materials (e.g. Plastic, Steel, Titanium). Products can have multiple materials and will appear in each material filter." items={materials} endpoint="/api/admin/materials" />
    </div>
  );
}
