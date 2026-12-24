import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { csvResponse, toCsv } from "@/lib/csv";

export async function GET() {
  if (!(await getSession())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const rows = await prisma.subscriber.findMany({ orderBy: { createdAt: "desc" } });
  return csvResponse("FRAMOOS-subscribers.csv", toCsv([["WhatsApp", "Email", "Joined"], ...rows.map((r) => [(r as { whatsapp?: string }).whatsapp ?? "", r.email ?? "", r.createdAt.toISOString()])]));
}
