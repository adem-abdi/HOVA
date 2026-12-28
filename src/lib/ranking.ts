import type { Property } from "@/lib/domain";

export type Criterion = "listingType" | "propertyType" | "neighbourhood" | "price" | "bedrooms" | "size" | "furnished" | "parking" | "reliableWater";
export interface SearchCriteria {
  listingType?: Property["listing_type"];
  propertyType?: Property["property_type"];
  neighbourhood?: string;
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  minSizeSqm?: number;
  maxSizeSqm?: number;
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
  const isOffice = p.property_type === "office";
  return {
    listingType: c.listingType ? p.listing_type === c.listingType : undefined,
    propertyType: c.propertyType ? p.property_type === c.propertyType : undefined,
    neighbourhood: c.neighbourhood ? p.neighbourhood.trim().toLocaleLowerCase() === c.neighbourhood.trim().toLocaleLowerCase() : undefined,
    price: (c.minPrice !== undefined && p.price_usd < c.minPrice) || (c.maxPrice !== undefined && p.price_usd > c.maxPrice) ? false : (c.minPrice !== undefined || c.maxPrice !== undefined ? true : undefined),
    bedrooms: c.bedrooms !== undefined && !isOffice ? p.bedrooms === c.bedrooms : undefined,
    size: (c.minSizeSqm !== undefined && (p.size_sqm ?? 0) < c.minSizeSqm) || (c.maxSizeSqm !== undefined && (p.size_sqm ?? 0) > c.maxSizeSqm) ? false : (c.minSizeSqm !== undefined || c.maxSizeSqm !== undefined ? true : undefined),
    furnished: c.furnished !== undefined ? p.furnished === c.furnished : undefined,
    parking: c.parking !== undefined ? p.parking === c.parking : undefined,
    reliableWater: c.reliableWater !== undefined ? p.water_reliability === "reliable" : undefined,
  };
}

function label(criterion: Criterion, c: SearchCriteria): string {
  switch (criterion) {
    case "listingType": return c.listingType === "sale" ? "for sale" : "for rent";
    case "propertyType": return c.propertyType ?? "property type";
    case "neighbourhood": return `in ${c.neighbourhood}`;
    case "price": return `${c.listingType === "sale" ? "price" : "monthly rent"} $${c.minPrice ?? 0}–$${c.maxPrice ?? "any"}`;
    case "bedrooms": return `${c.bedrooms} bedroom${c.bedrooms === 1 ? "" : "s"}`;
    case "size": return `${c.minSizeSqm ?? 0}–${c.maxSizeSqm ?? "any"} square metres`;
    case "furnished": return c.furnished ? "furnished" : "unfurnished";
    case "parking": return "parking";
    case "reliableWater": return "reliable water";
  }
}

function preferenceScore(p: Property, c: SearchCriteria, checks: Record<Criterion, boolean | undefined>): number {
  let score = 0;
  for (const key of Object.keys(checks) as Criterion[]) {
    if (checks[key] === true) score += key === "neighbourhood" || key === "price" ? 5 : 3;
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
    ? a.property.price_usd - b.property.price_usd || b.score - a.score
    : sortBy === "price_desc"
      ? b.property.price_usd - a.property.price_usd || b.score - a.score
      : b.score - a.score || a.property.price_usd - b.property.price_usd);
  const requestedLimit = Math.min(100, Math.max(1, criteria.limit ?? 8));
  let resultCount = Math.min(requestedLimit, ordered.length);
  const tiePrice = sortBy === "price_asc" ? ordered[0]?.property.price_usd : sortBy === "price_desc" ? ordered[0]?.property.price_usd : undefined;
  if (requestedLimit === 1 && tiePrice !== undefined) while (resultCount < ordered.length && ordered[resultCount - 1]?.property.price_usd === ordered[resultCount]?.property.price_usd) resultCount++;
  const tiedAtBestPrice = tiePrice !== undefined && ordered.filter((row) => row.property.price_usd === tiePrice).length > 1;
  return ordered.slice(0, resultCount).map(({ property, score, matched, unmet }) => ({
    property, score, matched, unmet, relaxedCriteria: useAlternatives ? relaxed : [], isExactMatch: unmet.length === 0 && !useAlternatives,
    priceTie: tiedAtBestPrice && property.price_usd === tiePrice, sortBy,
  }));
}
