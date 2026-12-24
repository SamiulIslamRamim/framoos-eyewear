import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { uploadPrivate } from "@/lib/imagekit-private";
import { deleteImages } from "@/lib/imagekit";

export const runtime = "nodejs";
const MAX_BYTES = 4 * 1024 * 1024;

const opt = z.string().trim().max(12).optional();
const schema = z.object({
  whatsapp: z.string().trim().regex(/^\+?[0-9\s-]{8,18}$/, "Enter a valid WhatsApp number"),
  email: z.string().trim().email().optional().or(z.literal("")),
  mode: z.enum(["upload", "manual"]),
  productId: z.string().optional(),
  rightSph: opt, rightCyl: opt, rightAxis: opt, leftSph: opt, leftCyl: opt, leftAxis: opt, pd: opt,
});

function sniff(b: Uint8Array) {
  const hex = Array.from(b.slice(0, 4)).map((x) => x.toString(16).padStart(2, "0")).join("");
  if (hex.startsWith("ffd8ff")) return true; // jpeg
  if (hex === "89504e47") return true; // png
  if (hex === "25504446") return true; // pdf
  if (hex === "52494646") return true; // webp (RIFF)
  return false;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`rx:${ip}`, 5, 10 * 60_000))
    return NextResponse.json({ error: "Too many submissions. Please try again later." }, { status: 429 });

  const fd = await req.formData().catch(() => null);
  if (!fd) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  const str = (k: string) => { const v = fd.get(k); return typeof v === "string" && v.trim() ? v.trim() : undefined; };
  const parsed = schema.safeParse(Object.fromEntries(
    ["whatsapp", "email", "mode", "productId", "rightSph", "rightCyl", "rightAxis", "leftSph", "leftCyl", "leftAxis", "pd"].map((k) => [k, str(k)])
  ));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid data" }, { status: 400 });
  const d = parsed.data;

  let card: { fileId: string; url: string } | null = null;
  if (d.mode === "upload") {
    const file = fd.get("card");
    if (!(file instanceof File) || file.size === 0) return NextResponse.json({ error: "Please attach your prescription." }, { status: 400 });
    if (file.size > MAX_BYTES) return NextResponse.json({ error: "File must be under 4 MB." }, { status: 400 });
    if (!sniff(new Uint8Array(await file.slice(0, 12).arrayBuffer())))
      return NextResponse.json({ error: "Only JPG, PNG, WEBP or PDF files are allowed." }, { status: 400 });
    card = await uploadPrivate(file);
  } else if (![d.rightSph, d.rightCyl, d.leftSph, d.leftCyl].some(Boolean)) {
    return NextResponse.json({ error: "Enter at least one lens power value." }, { status: 400 });
  }

  const product = d.productId ? await prisma.product.findUnique({ where: { id: d.productId }, select: { title: true } }) : null;

  try {
    const rx = await prisma.prescription.create({
      data: {
        whatsapp: d.whatsapp, email: d.email || null, productId: d.productId, productTitle: product?.title ?? "",
        cardUrl: card?.url, cardFileId: card?.fileId,
        rightSph: d.rightSph, rightCyl: d.rightCyl, rightAxis: d.rightAxis,
        leftSph: d.leftSph, leftCyl: d.leftCyl, leftAxis: d.leftAxis, pd: d.pd,
      },
      select: { id: true },
    });
    return NextResponse.json({ ok: true, id: rx.id }, { status: 201 });
  } catch (e) {
    if (card) await deleteImages([card.fileId]);
    throw e;
  }
}