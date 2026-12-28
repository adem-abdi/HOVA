import { z } from "zod";
import { getRepository } from "@/lib/repository";
import { rankProperties, type Criterion } from "@/lib/ranking";

export const searchPropertiesInput = z.object({
  neighbourhood: z.string().max(80).optional(), minRent: z.number().nonnegative().optional(), maxRent: z.number().positive().optional(),
  bedrooms: z.number().int().nonnegative().optional(), furnished: z.boolean().optional(), parking: z.boolean().optional(), reliableWater: z.boolean().optional(),
  moveInDate: z.string().date().optional(), mustHaves: z.array(z.enum(["neighbourhood", "price", "bedrooms", "furnished", "parking", "reliableWater"])).max(6).default([]),
  limit: z.number().int().min(1).max(20).default(8),
}).refine((v) => v.minRent === undefined || v.maxRent === undefined || v.minRent <= v.maxRent, { message: "minRent cannot exceed maxRent" });
export type SearchPropertiesInput = z.infer<typeof searchPropertiesInput>;
export type SearchPropertiesResult = { ok: true; data: ReturnType<typeof rankProperties> } | { ok: false; error: string };
export async function searchPropertiesTool(raw: unknown): Promise<SearchPropertiesResult> {
  const parsed = searchPropertiesInput.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Invalid property search criteria." };
  try {
    const data = rankProperties(await getRepository().listProperties(), parsed.data as SearchPropertiesInput & { mustHaves: Criterion[] });
    return { ok: true, data };
  } catch { return { ok: false, error: "Property search is temporarily unavailable." }; }
}
