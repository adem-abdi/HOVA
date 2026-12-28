import { randomUUID } from "node:crypto";
import { z } from "zod";
import { getRepository } from "@/lib/repository";
import { rateLimit } from "@/lib/rate-limit";

const requestSchema = z.object({
  propertyId: z.string().min(1).max(100), customerName: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(7).max(30), preferredDate: z.string().date(), preferredTime: z.string().max(40).default(""),
  note: z.string().max(500).default(""), idempotencyKey: z.string().uuid(),
});
export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!rateLimit(`viewing:${ip}`, 5, 60_000)) return Response.json({ error: "Too many requests. Please try again shortly." }, { status: 429 });
  let parsed: z.infer<typeof requestSchema>;
  try {
    const result = requestSchema.safeParse(await request.json());
    if (!result.success) return Response.json({ error: "Please check the name, phone, date and request details." }, { status: 400 });
    parsed = result.data;
  } catch { return Response.json({ error: "Invalid request body." }, { status: 400 }); }
  try {
    const repo = getRepository();
    const existing = (await repo.listViewingRequests()).find((row) => row.idempotency_key === parsed.idempotencyKey);
    if (existing) return Response.json({ reference: existing.id, status: existing.status }, { status: 200 });
    const property = await repo.getProperty(parsed.propertyId);
    if (!property || property.status !== "available") return Response.json({ error: "This property is no longer available. Please search for another home." }, { status: 409 });
    if (property.available_from > parsed.preferredDate) return Response.json({ error: "The property is not available by that date." }, { status: 409 });
    const saved = await repo.createViewingRequest({
      property_id: parsed.propertyId, customer_name: parsed.customerName, phone: parsed.phone,
      preferred_date: parsed.preferredDate, preferred_time: parsed.preferredTime, note: parsed.note,
      status: "pending", idempotency_key: parsed.idempotencyKey,
    });
    return Response.json({ reference: saved.id, status: saved.status }, { status: 201 });
  } catch (error) {
    console.error("Viewing request creation failed", error);
    return Response.json({ error: error instanceof Error && error.message === "PROPERTY_UNAVAILABLE" ? "This property is no longer available." : "Could not submit your request. Please try again." }, { status: 500 });
  }
}

export function newIdempotencyKey(): string { return randomUUID(); }
