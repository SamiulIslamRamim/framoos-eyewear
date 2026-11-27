import { NextResponse } from "next/server";
import { searchCards } from "@/lib/catalog";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim().slice(0, 80) ?? "";
  if (q.length < 2) return NextResponse.json([]);
  return NextResponse.json(await searchCards(q));
}