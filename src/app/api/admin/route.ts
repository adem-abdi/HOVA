import { timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { z } from "zod";
import { env } from "@/lib/env";
import { getRepository } from "@/lib/repository";
import { adminCookieName, adminCookieOptions, createAdminSession, verifyAdminSession } from "@/lib/admin-auth";
import { rateLimit } from "@/lib/rate-limit";

const loginSchema = z.object({ password: z.string().min(1).max(300) });
const statusSchema = z.object({ id: z.string().min(1), status: z.enum(["pending", "confirmed", "declined"]) });
async function authorized() { return verifyAdminSession((await cookies()).get(adminCookieName())?.value); }
export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!rateLimit(`admin-login:${ip}`, 5, 60_000)) return Response.json({ error: "Too many attempts." }, { status: 429 });
  const body = loginSchema.safeParse(await request.json().catch(() => null));
  if (!body.success || !env.ADMIN_PASSWORD || !env.SESSION_SECRET) return Response.json({ error: "Invalid credentials or admin is not configured." }, { status: 401 });
  const actual = Buffer.from(body.data.password); const expected = Buffer.from(env.ADMIN_PASSWORD);
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return Response.json({ error: "Incorrect password." }, { status: 401 });
  const jar = await cookies(); const opts = adminCookieOptions();
  jar.set(opts.name, createAdminSession(), { httpOnly: opts.httpOnly, secure: opts.secure, sameSite: opts.sameSite, path: opts.path, maxAge: opts.maxAge });
  return Response.json({ ok: true });
}
export async function GET() {
  if (!(await authorized())) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const repository = getRepository();
    const [requests, properties] = await Promise.all([repository.listViewingRequests(), repository.listProperties()]);
    const listings = new Map(properties.map((property) => [property.id, property]));
    return Response.json({ requests: requests.map((request) => ({
      ...request,
      property_title: listings.get(request.property_id)?.title ?? "Listing no longer available",
      property_neighbourhood: listings.get(request.property_id)?.neighbourhood ?? "",
    })) });
  }
  catch { return Response.json({ error: "Could not load requests." }, { status: 500 }); }
}
export async function PATCH(request: Request) {
  if (!(await authorized())) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body = statusSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Invalid request status." }, { status: 400 });
  try {
    const updated = await getRepository().updateViewingRequestStatus(body.data.id, body.data.status);
    return updated ? Response.json({ request: updated }) : Response.json({ error: "Request not found." }, { status: 404 });
  } catch { return Response.json({ error: "Could not update request." }, { status: 500 }); }
}
