import { z } from "zod";
import { getRepository } from "@/lib/repository";
import { rankProperties, type Criterion } from "@/lib/ranking";

export const searchPropertiesInput = z.object({
  neighbourhood: z.string().max(80).optional(), minRent: z.number().nonnegative().optional(), maxRent: z.number().positive().optional(),
  bedrooms: z.number().int().nonnegative().optional(), furnished: z.boolean().optional(), parking: z.boolean().optional(), reliableWater: z.boolean().optional(),
  moveInDate: z.string().date().optional(), mustHaves: z.array(z.enum(["neighbourhood", "price", "bedrooms", "furnished", "parking", "reliableWater"])).max(6).default([]),
  sortBy: z.enum(["match", "price_asc", "price_desc"]).default("match"), limit: z.number().int().min(1).max(100).default(8),
}).refine((v) => v.minRent === undefined || v.maxRent === undefined || v.minRent <= v.maxRent, { message: "minRent cannot exceed maxRent" });
export type SearchPropertiesInput = z.infer<typeof searchPropertiesInput>;
export type SearchPropertiesResult = { ok: true; data: ReturnType<typeof rankProperties> } | { ok: false; error: string };
export async function searchPropertiesTool(raw: unknown): Promise<SearchPropertiesResult> {
  const parsed = searchPropertiesInput.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Invalid property search criteria." };
  console.info("HOVA search_properties arguments", parsed.data);
  try {
    const properties = await getRepository().listProperties();
    const available = properties.filter((p) => p.status === "available");
    const filters: Array<[string, (p: (typeof properties)[number]) => boolean]> = [
      ["neighbourhood", (p) => !parsed.data.neighbourhood || p.neighbourhood.trim().toLocaleLowerCase() === parsed.data.neighbourhood.trim().toLocaleLowerCase()],
      ["rent", (p) => (parsed.data.minRent === undefined || p.monthly_rent_usd >= parsed.data.minRent) && (parsed.data.maxRent === undefined || p.monthly_rent_usd <= parsed.data.maxRent)],
      ["bedrooms", (p) => parsed.data.bedrooms === undefined || p.bedrooms === parsed.data.bedrooms],
      ["furnished", (p) => parsed.data.furnished === undefined || p.furnished === parsed.data.furnished],
      ["parking", (p) => parsed.data.parking === undefined || p.parking === parsed.data.parking],
      ["reliableWater", (p) => parsed.data.reliableWater !== true || p.water_reliability === "reliable"],
      ["moveInDate", (p) => !parsed.data.moveInDate || p.available_from <= parsed.data.moveInDate],
    ];
    let remaining = available;
    const filterCounts: Record<string, number> = { fetched: properties.length, available: available.length };
    for (const [name, predicate] of filters) {
      remaining = remaining.filter(predicate);
      filterCounts[name] = remaining.length;
    }
    const mustPredicates: Record<Criterion, (p: (typeof properties)[number]) => boolean> = {
      neighbourhood: filters[0]![1], price: filters[1]![1], bedrooms: filters[2]![1], furnished: filters[3]![1], parking: filters[4]![1], reliableWater: filters[5]![1],
    };
    let afterMustHaves = available;
    for (const key of parsed.data.mustHaves) afterMustHaves = afterMustHaves.filter(mustPredicates[key]);
    filterCounts.mustHaves = afterMustHaves.length;
    console.info("HOVA search_properties filter counts", filterCounts);
    const data = rankProperties(properties, parsed.data as SearchPropertiesInput & { mustHaves: Criterion[] });
    return { ok: true, data };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown database error";
    console.error("HOVA search_properties failed", { message });
    return { ok: false, error: `Property search failed: ${message}` };
  }
}
