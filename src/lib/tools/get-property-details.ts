import { z } from "zod";
import { getRepository } from "@/lib/repository";

export const getPropertyDetailsInput = z.object({ propertyId: z.string().min(1).max(100) });
export type GetPropertyDetailsResult = { ok: true; data: NonNullable<Awaited<ReturnType<ReturnType<typeof getRepository>["getProperty"]>>> } | { ok: false; error: string };
export async function getPropertyDetailsTool(raw: unknown): Promise<GetPropertyDetailsResult> {
  const parsed = getPropertyDetailsInput.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Invalid property ID." };
  try {
    const property = await getRepository().getProperty(parsed.data.propertyId);
    return property ? { ok: true, data: property } : { ok: false, error: "Property not found." };
  } catch { return { ok: false, error: "Property details are temporarily unavailable." }; }
}
