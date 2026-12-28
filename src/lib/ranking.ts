import type { Property } from "@/lib/domain";

export type Criterion = "neighbourhood" | "price" | "bedrooms" | "furnished" | "parking" | "reliableWater";
export interface SearchCriteria {
  neighbourhood?: string;
  minRent?: number;
  maxRent?: number;
  bedrooms?: number;
  furnished?: boolean;
  parking?: boolean;
  reliableWater?: boolean;
  moveInDate?: string;
  mustHaves?: Criterion[];
  limit?: number;
  sortBy?: "match" | "price_asc" | "price_desc";
}
export interface RankedProperty {
  property: Property;
  score: number;
  matched: string[];
  unmet: string[];
  relaxedCriteria: string[];
  isExactMatch: boolean;
  priceTie: boolean;
  sortBy: "match" | "price_asc" | "price_desc";
}

function checksFor(p: Property, c: SearchCriteria): Record<Criterion, boolean | undefined> {
  return {
      neighbourhood: c.neighbourhood ? p.neighbourhood.trim().toLocaleLowerCase() === c.neighbourhood.trim().toLocaleLowerCase() : undefined,
    price: (c.minRent !== undefined && p.monthly_rent_usd < c.minRent) || (c.maxRent !== undefined && p.monthly_rent_usd > c.maxRent) ? false : (c.minRent !== undefined || c.maxRent !== undefined ? true : undefined),
    bedrooms: c.bedrooms !== undefined ? p.bedrooms === c.bedrooms : undefined,
    furnished: c.furnished !== undefined ? p.furnished === c.furnished : undefined,
    parking: c.parking !== undefined ? p.parking === c.parking : undefined,
    reliableWater: c.reliableWater !== undefined ? p.water_reliability === "reliable" : undefined,
  };
}
function label(criterion: Criterion, c: SearchCriteria): string {
  switch (criterion) {
    case "neighbourhood": return `in ${c.neighbourhood}`;
    case "price": return `monthly rent $${c.minRent ?? 0}–$${c.maxRent ?? "any"}`;
    case "bedrooms": return `${c.bedrooms} bedroom${c.bedrooms === 1 ? "" : "s"}`;
    case "furnished": return c.furnished ? "furnished" : "unfurnished";
    case "parking": return "parking";
    case "reliableWater": return "reliable water";
  }
}
function preferenceScore(p: Property, c: SearchCriteria, checks: Record<Criterion, boolean | undefined>): number {
  let score = 0;
  for (const key of Object.keys(checks) as Criterion[]) {
    if (checks[key] === true) score += key === "neighbourhood" ? 5 : key === "price" ? 5 : 3;
  }
  if (c.moveInDate) score += p.available_from <= c.moveInDate ? 1 : 0;
  if (p.verification_status === "verified") score += 1;
  return score;
}

export function rankProperties(properties: Property[], criteria: SearchCriteria): RankedProperty[] {
  const candidates = properties.filter((p) => p.status === "available");
  const scored = candidates.map((property) => {
    const checks = checksFor(property, criteria);
    const matched = (Object.keys(checks) as Criterion[]).filter((key) => checks[key] === true).map((key) => label(key, criteria));
    const unmet = (Object.keys(checks) as Criterion[]).filter((key) => checks[key] === false).map((key) => label(key, criteria));
    const dateUnmet = criteria.moveInDate !== undefined && property.available_from > criteria.moveInDate;
    if (dateUnmet) unmet.push(`available by ${criteria.moveInDate}`);
    return { property, checks, matched, unmet, score: preferenceScore(property, criteria, checks) };
  });
  const exact = scored.filter((row) => row.unmet.length === 0);
  const useAlternatives = exact.length === 0 && scored.length > 0;
  const pool = useAlternatives ? scored.filter((row) => row.unmet.length === Math.min(...scored.map((item) => item.unmet.length))) : exact;
  const relaxed = useAlternatives ? [...new Set(pool.flatMap((row) => row.unmet))] : [];
  const sortBy = criteria.sortBy ?? "match";
  const ordered = pool.sort((a, b) => sortBy === "price_asc"
    ? a.property.monthly_rent_usd - b.property.monthly_rent_usd || b.score - a.score
    : sortBy === "price_desc"
      ? b.property.monthly_rent_usd - a.property.monthly_rent_usd || b.score - a.score
      : b.score - a.score || a.property.monthly_rent_usd - b.property.monthly_rent_usd);
  const requestedLimit = Math.min(100, Math.max(1, criteria.limit ?? 8));
  let resultCount = Math.min(requestedLimit, ordered.length);
  const tiePrice = sortBy === "price_asc" ? ordered[0]?.property.monthly_rent_usd : sortBy === "price_desc" ? ordered[0]?.property.monthly_rent_usd : undefined;
  if (requestedLimit === 1 && tiePrice !== undefined) while (resultCount < ordered.length && ordered[resultCount - 1]?.property.monthly_rent_usd === ordered[resultCount]?.property.monthly_rent_usd) resultCount++;
  const tiedAtBestPrice = tiePrice !== undefined && ordered.filter((row) => row.property.monthly_rent_usd === tiePrice).length > 1;
  return ordered
    .slice(0, resultCount)
    .map(({ property, score, matched, unmet }) => ({
      property, score, matched, unmet, relaxedCriteria: useAlternatives ? unmet : [], isExactMatch: unmet.length === 0 && !useAlternatives,
      priceTie: tiedAtBestPrice && property.monthly_rent_usd === tiePrice,
      sortBy,
    })).map((row) => ({ ...row, relaxedCriteria: useAlternatives ? relaxed : [] }));
}
