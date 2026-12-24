import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { normalizeBdPhone } from "@/lib/phone";

const schema = z.object({
  whatsapp: z.string().trim().optional().or(z.literal("")),
  email: z.string().trim().toLowerCase().email().optional().or(z.literal("")),
});

export async function POST(req: Request) {
  const p = schema.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "Enter a valid WhatsApp number or email." }, { status: 400 });
  const whatsappRaw = p.data.whatsapp?.trim() ?? "";
  const email = p.data.email?.trim() ?? "";
  const whatsapp = whatsappRaw ? (normalizeBdPhone(whatsappRaw) ?? whatsappRaw) : "";
  if (!whatsapp && !email) return NextResponse.json({ error: "WhatsApp number or email is required." }, { status: 400 });

  if (whatsapp) {
    await prisma.subscriber.upsert({ where: { whatsapp }, update: { email: email || undefined }, create: { whatsapp, email: email || null } });
  } else {
    // fallback email-only: store as whatsapp placeholder not possible; keep simple
    // create with email in whatsapp field is bad. Instead use a special record.
    // Better: find existing by email? schema no longer unique by email.
    const existing = await prisma.subscriber.findFirst({ where: { email } });
    if (!existing) await prisma.subscriber.create({ data: { whatsapp: `email:${email}`, email } });
  }
  return NextResponse.json({ ok: true });
}
