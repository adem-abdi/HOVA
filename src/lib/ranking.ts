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
}
export interface RankedProperty {
  property: Property;
  score: number;
  matched: string[];
  unmet: string[];
  relaxedCriteria: string[];
  isExactMatch: boolean;
}

function checksFor(p: Property, c: SearchCriteria): Record<Criterion, boolean | undefined> {
  return {
    neighbourhood: c.neighbourhood ? p.neighbourhood.toLowerCase() === c.neighbourhood.toLowerCase() : undefined,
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
  const must = criteria.mustHaves ?? [];
  const candidates = properties.filter((p) => p.status === "available");
  const scored = candidates.map((property) => {
    const checks = checksFor(property, criteria);
    const matched = (Object.keys(checks) as Criterion[]).filter((key) => checks[key] === true).map((key) => label(key, criteria));
    const unmet = (Object.keys(checks) as Criterion[]).filter((key) => checks[key] === false).map((key) => label(key, criteria));
    const unmetMust = must.filter((key) => checks[key] === false);
    return { property, checks, matched, unmet, unmetMust, score: preferenceScore(property, criteria, checks) };
  });
  const exact = scored.filter((row) => row.unmetMust.length === 0);
  const useAlternatives = exact.length === 0 && must.length > 0;
  const pool = useAlternatives ? scored.filter((row) => row.unmetMust.length === Math.min(...scored.map((item) => item.unmetMust.length))) : exact;
  const relaxed = useAlternatives ? [...new Set(pool.flatMap((row) => row.unmetMust.map((key) => label(key, criteria))))] : [];
  return pool.sort((a, b) => b.score - a.score || a.property.monthly_rent_usd - b.property.monthly_rent_usd)
    .slice(0, Math.min(20, Math.max(1, criteria.limit ?? 8)))
    .map(({ property, score, matched, unmet, unmetMust }) => ({
      property, score, matched, unmet, relaxedCriteria: unmetMust.map((key) => label(key, criteria)), isExactMatch: unmetMust.length === 0 && !useAlternatives,
    })).map((row) => ({ ...row, relaxedCriteria: useAlternatives ? relaxed : [] }));
}
