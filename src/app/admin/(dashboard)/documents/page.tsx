import { prisma } from "@/lib/prisma";
import { DocumentsManager } from "./documents-manager";

export default async function DocumentsPage() {
  let docs: Awaited<ReturnType<typeof prisma.document.findMany>> = [];
  let dbReady = true;

  try {
    docs = await prisma.document.findMany({ orderBy: { createdAt: "desc" } });
  } catch (e) {
    // Handles missing table before migration (Prisma P2021) without crashing the admin page.
    const code = (e as { code?: string })?.code;
    if (code === "P2021") dbReady = false;
    else throw e;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">Documents</h1>
        <p className="mt-1 text-sm text-muted-foreground">Store visiting card images and notes. Deleting a document removes it permanently.</p>
      </div>
      {!dbReady && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          Documents table is not created in the database yet. Run <code className="font-mono">npx prisma db push</code> (or your migration) to enable this feature.
        </div>
      )}
      <DocumentsManager initial={docs} />
    </div>
  );
}
