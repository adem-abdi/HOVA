import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { env } from "@/lib/env";

const COOKIE = "hova_admin";
const MAX_AGE = 8 * 60 * 60;
function signature(value: string): string {
  if (!env.SESSION_SECRET) throw new Error("SESSION_SECRET is not configured");
  return createHmac("sha256", env.SESSION_SECRET).update(value).digest("base64url");
}
export function createAdminSession(): string {
  const data = `${Date.now() + MAX_AGE * 1000}`;
  return `${data}.${signature(data)}`;
}
export function verifyAdminSession(token?: string): boolean {
  if (!token || !env.SESSION_SECRET) return false;
  const [expiry, supplied] = token.split(".");
  if (!expiry || !supplied || Number(expiry) < Date.now()) return false;
  const expected = signature(expiry);
  const a = Buffer.from(expected); const b = Buffer.from(supplied);
  return a.length === b.length && timingSafeEqual(a, b);
}
export function adminCookieOptions() {
  return { name: COOKIE, httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict" as const, path: "/", maxAge: MAX_AGE };
}
export function adminCookieName() { return COOKIE; }
