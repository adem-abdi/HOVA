import type { Language } from "@/lib/dictionary";
import type { Property } from "@/lib/domain";
import type { Criterion } from "@/lib/ranking";

export type PriceSort = "match" | "price_asc" | "price_desc";
export type SearchArguments = {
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
  sortBy?: PriceSort;
};

export function detectPriceSort(text: string): PriceSort {
  if (/\b(most expensive|priciest|highest priced|highest-price|highest rent|highest price)\b|ugu\s+qaalisan/i.test(text)) return "price_desc";
  if (/\b(cheapest|least expensive|lowest priced|lowest-price|lowest rent|lowest price)\b|ugu\s+jaban/i.test(text)) return "price_asc";
  return "match";
}

export function isPluralPriceRequest(text: string): boolean {
  if (/\b(cheapest|most expensive|priciest|least expensive|lowest price|highest price)\s+(houses|homes|rentals|properties|apartments|offices)\b/i.test(text)) return true;
  if (/\b(guryaha|guryo)\b/i.test(text) && /ugu\s+(jaban|qaalisan)/i.test(text)) return true;
  return false;
}

export function isAllAvailableRequest(text: string): boolean {
  return /\b(all|every)\b.*\b(available|rental|rentals|houses|homes|properties|apartments|offices)\b|\b(show|list|browse)\s+(all|every)\b|\bdhammaan\b.*\b(guryaha|guryo)\b/i.test(text);
}

export function isCompareFirstTwoRequest(text: string): boolean {
  return /labada\s+hore.*(isbarbar|barbar)|isbarbar\s+dhig.*labada\s+hore|compare\s+(the\s+)?first\s+two/i.test(text);
}

export function parseHousingIntent(text: string, existing: SearchArguments = {}): { language: Language; allAvailable: boolean; args: SearchArguments } {
  const args: SearchArguments = { ...existing };
  const allAvailable = isAllAvailableRequest(text);
  const sortBy = detectPriceSort(text);
  const plural = isPluralPriceRequest(text);

  if (allAvailable) return { language: /\b(guryaha|guryo|kiro|jaban|qaalisan|rabaa|tus)\b/i.test(text) ? "so" : "en", allAvailable: true, args: { ...args, limit: 100, sortBy: "match", mustHaves: [] } };

  if (/\b(buy|buying|purchase|sale|for sale)\b|iib/i.test(text)) args.listingType = "sale";
  else if (/\b(rent|rental|renting|lease|for rent)\b|\bkiro\b/i.test(text)) args.listingType = "rent";
  if (/\b(apartment|apartments|flat|flats)\b/i.test(text)) args.propertyType = "apartment";
  else if (/\b(office|offices|workspace)\b/i.test(text)) args.propertyType = "office";
  else if (/\b(house|houses|home|homes)\b|\bguri\b/i.test(text)) args.propertyType = "house";

  if (sortBy !== "match") {
    args.sortBy = sortBy;
    args.limit = plural ? 3 : 1;
    if (/\b(hargeisa|hargeysa)\b/i.test(text) && !/jigjiga\s+yar|shacabka|26\s+june|ahmed\s+dhagah|koodbuur|new\s+hargeisa/i.test(text)) delete args.neighbourhood;
  }

  const area = text.match(/jigjiga\s+yar/i);
  if (area) args.neighbourhood = "Jigjiga Yar";
  const budget = text.match(/\$?\s*(\d[\d,]*)\s*(?:to|–|—|-|ilaa)\s*\$?\s*(\d[\d,]*)/i);
  if (budget) { args.minPrice = Number(budget[1]!.replaceAll(",", "")); args.maxPrice = Number(budget[2]!.replaceAll(",", "")); }
  const under = text.match(/(?:under|below|less than|ka yar)\s*\$?\s*(\d[\d,]*)/i);
  if (under) args.maxPrice = Number(under[1]!.replaceAll(",", ""));
  const bedrooms = text.match(/\b(\d+)\s*[- ]?bed(?:room)?s?\b|\b(two|three|four|one)\s*[- ]?bed(?:room)?s?\b|\b(1|2|3|4|laba|saddex|afar|hal)\s+qol\s+jiif\b/i);
  if (bedrooms && args.propertyType !== "office") {
    const token = (bedrooms[1] ?? bedrooms[2] ?? bedrooms[3] ?? "").toLowerCase();
    const counts: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, hal: 1, laba: 2, saddex: 3, afar: 4 };
    args.bedrooms = counts[token] ?? Number(token);
  }
  const sizeRange = text.match(/(\d+)\s*(?:to|–|—|-|and)\s*(\d+)\s*(?:sqm|m2|m²|square\s+met(?:re|er)s?)/i) ?? text.match(/(?:between)\s+(\d+)\s+and\s+(\d+)\s*(?:sqm|m2|m²|square\s+met(?:re|er)s?)/i);
  const singleSize = text.match(/(?:over|above|at least|under|below)\s*(\d+)\s*(?:sqm|m2|m²|square\s+met(?:re|er)s?)/i);
  if (sizeRange) { args.minSizeSqm = Number(sizeRange[1]); args.maxSizeSqm = Number(sizeRange[2]); }
  else if (singleSize) {
    if (/under|below/i.test(singleSize[0])) args.maxSizeSqm = Number(singleSize[1]);
    else args.minSizeSqm = Number(singleSize[1]);
  }
  if (/\bfurnished\b|qalabaysan|qalabeysan/i.test(text)) args.furnished = true;
  if (/\b(unfurnished|not furnished)\b|aan\s+qalabaysnayn/i.test(text)) args.furnished = false;
  if (/\bparking\b|baabuur\s+dhigasho/i.test(text)) args.parking = true;
  if (/\b(no parking|without parking)\b|baabuur\s+dhigasho\s+la'aan/i.test(text)) args.parking = false;
  if (/reliable\s+water|biyo\s+joogto\s+ah/i.test(text)) args.reliableWater = true;
  if (/\bin\s+hargeisa\b|\bin\s+hargeysa\b/i.test(text) && !/jigjiga\s+yar|shacabka|26\s+june|ahmed\s+dhagah|koodbuur/i.test(text)) delete args.neighbourhood;

  const required: Criterion[] = [...(args.mustHaves ?? [])];
  for (const [condition, key] of [[area, "neighbourhood"], [budget || under, "price"], [bedrooms, "bedrooms"], [sizeRange || singleSize, "size"], [args.listingType, "listingType"], [args.propertyType, "propertyType"], [/\bfurnished\b|qalabaysan|qalabeysan/i.test(text), "furnished"], [/\bparking\b|baabuur\s+dhigasho/i.test(text), "parking"], [/reliable\s+water|biyo\s+joogto\s+ah/i.test(text), "reliableWater"]] as const) {
    if (condition && !required.includes(key as Criterion)) required.push(key as Criterion);
  }
  if (required.length) args.mustHaves = required;
  const isSomali = /\b(i\s+tus|waxaan|rabaa|guri|guryaha|kiro|qol\s+jiif|qalabaysan|qalabeysan|baabuur\s+dhigasho|biyo\s+joogto|bishii|ugu\s+jaban|ugu\s+qaalisan|hargeysa|labada|isbarbar\s+dhig)\b/i.test(text);
  return { language: isSomali ? "so" : "en", allAvailable: false, args };
}
