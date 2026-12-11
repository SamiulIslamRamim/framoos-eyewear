import { SignJWT, jwtVerify } from "jose";

export const COOKIE_NAME = "FRAMOOS_admin";
export const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

const secret = () => new TextEncoder().encode(process.env.JWT_SECRET!);

export type AdminClaims = { sub: string; email: string };

export async function signToken(claims: AdminClaims) {
  return new SignJWT({ email: claims.email })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(claims.sub)
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());
}

export async function verifyToken(token?: string | null): Promise<AdminClaims | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"] });
    return { sub: payload.sub!, email: payload.email as string };
  } catch {
    return null;
  }
}