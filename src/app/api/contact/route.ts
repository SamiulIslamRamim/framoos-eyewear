import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  whatsapp: z.string().trim().max(30).optional().or(z.literal("")),
  email: z.string().trim().email().optional().or(z.literal("")),
  message: z.string().trim().min(5).max(2000),
  website: z.string().optional(), // honeypot
});

export async function POST(req: Request) {
  const p = schema.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "Please fill in all fields." }, { status: 400 });
  if (p.data.website) return NextResponse.json({ ok: true }); // bot: pretend success
  const { name, whatsapp, email, message } = p.data;
  if (!whatsapp && !email) return NextResponse.json({ error: "WhatsApp number or email is required." }, { status: 400 });
  await prisma.contactMessage.create({ data: { name, whatsapp: whatsapp || "", email: email || null, message } });
  return NextResponse.json({ ok: true });
}
