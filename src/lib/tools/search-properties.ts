import { z } from "zod";
import { getRepository } from "@/lib/repository";
import { rankProperties, type Criterion } from "@/lib/ranking";

export const searchPropertiesInput = z.object({
  listingType: z.enum(["rent", "sale"]).optional(),
  propertyType: z.enum(["house", "apartment", "office"]).optional(),
  neighbourhood: z.string().max(80).optional(),
  minPrice: z.number().nonnegative().optional(),
  maxPrice: z.number().positive().optional(),
  bedrooms: z.number().int().nonnegative().optional(),
  minSizeSqm: z.number().positive().optional(),
  maxSizeSqm: z.number().positive().optional(),
  furnished: z.boolean().optional(),
  parking: z.boolean().optional(),
  reliableWater: z.boolean().optional(),
  moveInDate: z.string().date().optional(),
  mustHaves: z.array(z.enum(["listingType", "propertyType", "neighbourhood", "price", "bedrooms", "size", "furnished", "parking", "reliableWater"])).max(9).default([]),
  sortBy: z.enum(["match", "price_asc", "price_desc"]).default("match"),
  limit: z.number().int().min(1).max(100).default(8),
}).refine((v) => v.minPrice === undefined || v.maxPrice === undefined || v.minPrice <= v.maxPrice, { message: "minPrice cannot exceed maxPrice" })
  .refine((v) => v.minSizeSqm === undefined || v.maxSizeSqm === undefined || v.minSizeSqm <= v.maxSizeSqm, { message: "minSizeSqm cannot exceed maxSizeSqm" });
export type SearchPropertiesInput = z.infer<typeof searchPropertiesInput>;
export type SearchPropertiesResult = { ok: true; data: ReturnType<typeof rankProperties> } | { ok: false; error: string };

export async function searchPropertiesTool(raw: unknown): Promise<SearchPropertiesResult> {
  const parsed = searchPropertiesInput.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Invalid property search criteria." };
  console.info("HOVA search_properties arguments", parsed.data);
  try {
    const properties = await getRepository().listProperties();
    const criteria = { ...parsed.data, listingType: parsed.data.listingType ?? "rent" } as SearchPropertiesInput & { mustHaves: Criterion[] };
    const data = rankProperties(properties, criteria);
    return { ok: true, data };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown database error";
    console.error("HOVA search_properties failed", { message });
    return { ok: false, error: `Property search failed: ${message}` };
  }
}
