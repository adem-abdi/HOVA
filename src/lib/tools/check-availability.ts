import { z } from "zod";
import { getRepository } from "@/lib/repository";

export const checkAvailabilityInput = z.object({ propertyId: z.string().min(1).max(100), date: z.string().date().optional() });
export type CheckAvailabilityResult = { ok: true; data: { propertyId: string; available: boolean; status: string; availableFrom: string; requestedDate?: string } } | { ok: false; error: string };
export async function checkAvailabilityTool(raw: unknown): Promise<CheckAvailabilityResult> {
  const parsed = checkAvailabilityInput.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Invalid availability query." };
  try {
    const property = await getRepository().getProperty(parsed.data.propertyId);
    if (!property) return { ok: false, error: "Property not found." };
    const dateOk = !parsed.data.date || property.available_from <= parsed.data.date;
    return { ok: true, data: { propertyId: property.id, available: property.status === "available" && dateOk, status: property.status, availableFrom: property.available_from, requestedDate: parsed.data.date } };
  } catch { return { ok: false, error: "Availability is temporarily unavailable." }; }
}
