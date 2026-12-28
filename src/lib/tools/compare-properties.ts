import { z } from "zod";
import { getRepository } from "@/lib/repository";

export const comparePropertiesInput = z.object({ propertyIds: z.array(z.string().min(1).max(100)).min(2).max(4) });
export type ComparePropertiesResult = { ok: true; data: Array<{ id: string; title: string; price: number; location: string; bedrooms: number; bathrooms: number; furnished: boolean; parking: boolean; water: string; availability: string; verification: string; description: string }> } | { ok: false; error: string };
export async function comparePropertiesTool(raw: unknown): Promise<ComparePropertiesResult> {
  const parsed = comparePropertiesInput.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Choose two to four properties to compare." };
  try {
    const all = await getRepository().listProperties();
    const chosen = parsed.data.propertyIds.map((id) => all.find((p) => p.id === id));
    if (chosen.some((p) => !p)) return { ok: false, error: "One or more properties could not be found." };
    return { ok: true, data: chosen.map((p) => ({ id: p!.id, title: p!.title, price: p!.monthly_rent_usd, location: `${p!.neighbourhood} · ${p!.address_note}`, bedrooms: p!.bedrooms, bathrooms: p!.bathrooms, furnished: p!.furnished, parking: p!.parking, water: p!.water_reliability, availability: p!.status, verification: p!.verification_status, description: p!.description })) };
  } catch { return { ok: false, error: "Comparison is temporarily unavailable." }; }
}
