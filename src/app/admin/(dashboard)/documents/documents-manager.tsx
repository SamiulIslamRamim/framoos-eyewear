"use client";
/* eslint-disable @next/next/no-img-element */
import { useRef, useState } from "react";
import { toast } from "sonner";
import { ImagePlus, Loader2, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { uploadToImageKit } from "@/lib/upload-client";

type Doc = {
  id: string;
  label: string;
  note: string;
  imageUrl: string;
  imageFileId: string | null;
  createdAt: string | Date;
};

export function DocumentsManager({ initial }: { initial: Doc[] }) {
  const [docs, setDocs] = useState<Doc[]>(initial);
  const [label, setLabel] = useState("");
  const [note, setNote] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function pickFile(f?: File | null) {
    if (!f) return;
    if (!f.type.startsWith("image/")) return toast.error("Please select an image file.");
    if (f.size > 5 * 1024 * 1024) return toast.error("Image must be under 5 MB.");
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  function resetForm() {
    setLabel("");
    setNote("");
    setFile(null);
    setPreview("");
    if (fileRef.current) fileRef.current.value = "";
  }

  async function add() {
    const cleanLabel = label.trim();
    if (!cleanLabel) return toast.error("Label is required.");
    if (!file) return toast.error("Please choose a visiting card image.");

    setBusy(true);
    try {
      const { url, fileId } = await uploadToImageKit(file, "/framoos/documents");
      const res = await fetch("/api/admin/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label: cleanLabel, note: note.trim(), imageUrl: url, imageFileId: fileId }),
      });
      const j = await res.json().catch(() => null);
      if (!res.ok) throw new Error(j?.error ?? "Could not save document");
      setDocs((s) => [j as Doc, ...s]);
      resetForm();
      toast.success("Document added");
    } catch (e) {
      toast.error((e as Error).message || "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  async function remove(doc: Doc) {
    if (!confirm(`Delete "${doc.label}" permanently? This cannot be undone.`)) return;
    setDeletingId(doc.id);
    try {
      const res = await fetch(`/api/admin/documents/${doc.id}`, { method: "DELETE" });
      const j = await res.json().catch(() => null);
      if (!res.ok) throw new Error(j?.error ?? "Delete failed");
      setDocs((s) => s.filter((d) => d.id !== doc.id));
      toast.success("Document deleted permanently");
    } catch (e) {
      toast.error((e as Error).message || "Delete failed");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
      <section className="space-y-4 rounded-xl border border-dark-border bg-dark-card p-4 sm:p-5">
        <div>
          <h2 className="text-sm font-bold">Add Document</h2>
          <p className="mt-1 text-xs text-muted-foreground">Upload a visiting card image with a label and note.</p>
        </div>

        <div className="space-y-1.5">
          <Label>Label *</Label>
          <Input className="border-dark-border bg-dark-surface" placeholder="e.g. Lens supplier visiting card" value={label} onChange={(e) => setLabel(e.target.value)} />
        </div>

        <div className="space-y-1.5">
          <Label>Note</Label>
          <Textarea rows={3} className="border-dark-border bg-dark-surface" placeholder="Phone, address, or any note..." value={note} onChange={(e) => setNote(e.target.value)} />
        </div>

        <div className="space-y-2">
          <Label>Visiting card image *</Label>
          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-dark-border bg-dark-surface px-4 py-6 text-center transition hover:border-neon/60">
            {preview ? (
              <img src={preview} alt="Preview" className="max-h-44 w-auto rounded-lg object-contain" />
            ) : (
              <>
                <ImagePlus className="size-7 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Tap to choose image (JPG/PNG, max 5MB)</span>
              </>
            )}
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => pickFile(e.target.files?.[0])} />
          </label>
          {file && <p className="truncate text-[11px] text-muted-foreground">Selected: {file.name}</p>}
        </div>

        <Button onClick={add} disabled={busy} className="w-full font-bold">
          {busy ? <><Loader2 className="size-4 animate-spin" /> Uploading...</> : <><Upload className="size-4" /> Save Document</>}
        </Button>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold">Saved Documents</h2>
          <span className="font-mono text-[11px] text-muted-foreground">{docs.length} total</span>
        </div>

        {!docs.length ? (
          <div className="rounded-xl border border-dashed border-dark-border px-4 py-12 text-center text-sm text-muted-foreground">
            No documents yet. Add your first visiting card.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {docs.map((doc) => (
              <article key={doc.id} className="overflow-hidden rounded-xl border border-dark-border bg-dark-card">
                <a href={doc.imageUrl} target="_blank" rel="noreferrer" className="block bg-black/30">
                  <img src={doc.imageUrl} alt={doc.label} className="h-48 w-full object-contain p-2" loading="lazy" />
                </a>
                <div className="space-y-2 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold">{doc.label}</h3>
                      <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                        {new Date(doc.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(doc)}
                      disabled={deletingId === doc.id}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-red-500/30 px-2.5 py-2 text-[11px] font-bold text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                      aria-label={`Delete ${doc.label}`}
                      title="Delete permanently"
                    >
                      {deletingId === doc.id ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
                      <span className="hidden sm:inline">Delete</span>
                    </button>
                  </div>
                  {doc.note && <p className="whitespace-pre-wrap break-words text-xs leading-relaxed text-muted-foreground">{doc.note}</p>}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
