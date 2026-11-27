import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE_NAME, MAX_AGE, signToken, verifyToken } from "./jwt";

export async function setSession(user: { id: string; email: string }) {
  const token = await signToken({ sub: user.id, email: user.email });
  (await cookies()).set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function clearSession() {
  (await cookies()).delete(COOKIE_NAME);
}

export async function getSession() {
  return verifyToken((await cookies()).get(COOKIE_NAME)?.value);
}

/** Use in server components / layouts */
export async function requireAdminPage() {
  const s = await getSession();
  if (!s) redirect("/admin/login");
  return s;
}

/** Use in route handlers. Returns the session or null, and the handler returns 401 on null. */
export const requireAdminApi = getSession;