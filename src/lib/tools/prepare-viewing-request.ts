import { z } from "zod";
import { getRepository } from "@/lib/repository";

export const prepareViewingRequestInput = z.object({ propertyId: z.string().min(1).max(100), preferredDate: z.string().date().optional(), preferredTime: z.string().max(40).optional() });
export type PrepareViewingRequestResult = { ok: true; data: { propertyId: string; title: string; neighbourhood: string; preferredDate: string; preferredTime: string; opensConfirmationForm: true } } | { ok: false; error: string };
export async function prepareViewingRequestTool(raw: unknown): Promise<PrepareViewingRequestResult> {
  const parsed = prepareViewingRequestInput.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Invalid viewing request draft." };
  try {
    const property = await getRepository().getProperty(parsed.data.propertyId);
    if (!property) return { ok: false, error: "Property not found." };
    if (property.status !== "available") return { ok: false, error: "This property is not available for viewing requests." };
    if (parsed.data.preferredDate && property.available_from > parsed.data.preferredDate) return { ok: false, error: "This property is not available by the requested date." };
    return { ok: true, data: { propertyId: property.id, title: property.title, neighbourhood: property.neighbourhood, preferredDate: parsed.data.preferredDate ?? property.available_from, preferredTime: parsed.data.preferredTime ?? "", opensConfirmationForm: true } };
  } catch { return { ok: false, error: "Could not prepare this viewing request." }; }
}
