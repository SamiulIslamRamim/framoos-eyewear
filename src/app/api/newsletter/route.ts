import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({ email: z.string().trim().toLowerCase().email() });

export async function POST(req: Request) {
  const p = schema.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });
  await prisma.subscriber.upsert({ where: { email: p.data.email }, update: {}, create: { email: p.data.email } });
  return NextResponse.json({ ok: true });
}