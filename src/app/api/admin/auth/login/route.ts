import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validators/auth";
import { setSession } from "@/lib/session";

// compared against when the user doesn't exist, so response time doesn't reveal valid emails
const DUMMY_HASH = "$2a$12$C6UzMDM.H6dfI/f/IKcEeO5nZ7F1o0o3o4fGqf3l8l6wq0n2s6o5e";

export async function POST(req: Request) {
  const parsed = loginSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
  }
  const { email, password } = parsed.data;

  const user = await prisma.adminUser.findUnique({ where: { email } });
  const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);

  if (!user || !ok) {
    return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
  }

  await setSession(user);
  return NextResponse.json({ ok: true, user: { email: user.email, name: user.name } });
}