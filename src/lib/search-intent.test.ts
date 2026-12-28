import { describe, expect, it } from "vitest";
import { rankProperties } from "@/lib/ranking";
import { seedProperties } from "@/lib/seed";
import { detectLanguage } from "@/lib/dictionary";
import { isCompareFirstTwoRequest, parseHousingIntent } from "@/lib/search-intent";

describe("price sorting", () => {
  it("sorts by price before applying the requested limit", () => {
    const cheapest = rankProperties(seedProperties, { listingType: "rent", propertyType: "house", sortBy: "price_asc", limit: 1 });
    const priciest = rankProperties(seedProperties, { listingType: "rent", propertyType: "house", sortBy: "price_desc", limit: 1 });
    expect(cheapest[0]?.property.price_usd).toBe(350);
    expect(priciest[0]?.property.price_usd).toBe(720);
  });

  it("includes all homes tied at the cutoff price", () => {
    const original = seedProperties.find((p) => p.id === "hova-012")!;
    const tied = { ...original, id: "tie-012", title: "Second lowest-priced house" };
    const result = rankProperties([...seedProperties, tied], { sortBy: "price_asc", limit: 1 });
    expect(result).toHaveLength(2);
    expect(result.every((item) => item.property.price_usd === 350 && item.priceTie)).toBe(true);
  });

  it("includes all homes tied for the highest price in a singular query", () => {
    const original = seedProperties.find((p) => p.id === "hova-015")!;
    const tied = { ...original, id: "tie-015", title: "Second highest-priced house" };
    const result = rankProperties([...seedProperties, tied], { listingType: "rent", propertyType: "house", sortBy: "price_desc", limit: 1 });
    expect(result).toHaveLength(2);
    expect(result.every((item) => item.property.price_usd === 720 && item.priceTie)).toBe(true);
  });

  it("caps plural cheapest searches at three homes even when the cutoff is tied", () => {
    const original = seedProperties.find((p) => p.id === "hova-005")!;
    const tied = [{ ...original, id: "tie-005a" }, { ...original, id: "tie-005b" }];
    const result = rankProperties([...seedProperties, ...tied], { listingType: "rent", sortBy: "price_asc", limit: 3 });
    expect(result).toHaveLength(3);
    expect(result.map((item) => item.property.price_usd)).toEqual([350, 390, 390]);
  });
});

describe("English and Somali housing intent", () => {
  it("uses a single city-wide result for the most expensive house", () => {
    const intent = parseHousingIntent("Show me the most expensive house in Hargeisa", { neighbourhood: "Shacabka", bedrooms: 2 });
    expect(intent.args).toMatchObject({ sortBy: "price_desc", limit: 1, bedrooms: 2 });
    expect(intent.args.neighbourhood).toBeUndefined();
  });

  it("uses up to three city-wide results for plural cheapest houses", () => {
    const intent = parseHousingIntent("Show me the cheapest houses in Hargeisa");
    expect(intent.args).toMatchObject({ sortBy: "price_asc", limit: 3 });
    expect(intent.args.neighbourhood).toBeUndefined();
  });

  it("uses one city-wide result for the singular cheapest-house prompt", () => {
    const intent = parseHousingIntent("Show me the cheapest house in Hargeisa");
    expect(intent.args).toMatchObject({ sortBy: "price_asc", limit: 1 });
    expect(intent.args.neighbourhood).toBeUndefined();
  });

  it("understands Somali singular and plural price requests", () => {
    expect(parseHousingIntent("I tus guriga ugu qaalisan Hargeysa").args).toMatchObject({ sortBy: "price_desc", limit: 1 });
    expect(parseHousingIntent("I tus guryaha ugu jaban").args).toMatchObject({ sortBy: "price_asc", limit: 3 });
  });

  it("keeps specified bedroom, budget, and neighbourhood filters when adding a price sort", () => {
    const intent = parseHousingIntent("Show me the cheapest two-bedroom house in Jigjiga Yar for $400 to $600");
    expect(intent.args).toMatchObject({ sortBy: "price_asc", limit: 1, neighbourhood: "Jigjiga Yar", bedrooms: 2, minPrice: 400, maxPrice: 600 });
  });

  it("parses common Somali rental filters and keeps database neighbourhood spelling", () => {
    const intent = parseHousingIntent("Waxaan rabaa guri kiro ah oo qalabaysan, laba qol jiif, oo u dhow Jigjiga Yar, $400 ilaa $600 bishii, leh baabuur dhigasho iyo biyo joogto ah.");
    expect(intent.language).toBe("so");
    expect(intent.args).toMatchObject({ neighbourhood: "Jigjiga Yar", minPrice: 400, maxPrice: 600, bedrooms: 2, furnished: true, parking: true, reliableWater: true });
  });

  it("parses sale apartments and office size", () => {
    expect(parseHousingIntent("Show me apartments for sale under $60000").args).toMatchObject({ listingType: "sale", propertyType: "apartment", maxPrice: 60000 });
    expect(parseHousingIntent("Find a rental office between 80 and 140 square metres").args).toMatchObject({ listingType: "rent", propertyType: "office", minSizeSqm: 80, maxSizeSqm: 140 });
  });

  it("detects Somali follow-up language", () => {
    expect(detectLanguage("Labada hore isbarbar dhig.")).toBe("so");
    expect(isCompareFirstTwoRequest("Labada hore isbarbar dhig.")).toBe(true);
  });
});
