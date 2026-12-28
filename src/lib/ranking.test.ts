import { describe, expect, it } from "vitest";
import { rankProperties } from "@/lib/ranking";
import { seedProperties } from "@/lib/seed";

describe("rankProperties", () => {
  it("returns the three exact Hargeisa demo matches for the acceptance scenario", () => {
    const result = rankProperties(seedProperties, { neighbourhood: "Jigjiga Yar", minPrice: 400, maxPrice: 600, bedrooms: 2, furnished: true, parking: true, reliableWater: true, moveInDate: "2027-01-15", mustHaves: ["neighbourhood", "price", "bedrooms", "furnished", "parking", "reliableWater"] });
    expect(result.map((item) => item.property.id).sort()).toEqual(["hova-001", "hova-002", "hova-003"]);
    expect(result.every((item) => item.isExactMatch)).toBe(true);
  });
  it("never returns unavailable properties", () => {
    const result = rankProperties(seedProperties, {});
    expect(result.some((item) => ["rented", "reserved"].includes(item.property.status))).toBe(false);
  });
  it("labels alternatives and names each relaxed must-have", () => {
    const result = rankProperties(seedProperties, { listingType: "rent", neighbourhood: "Jigjiga Yar", minPrice: 1000, maxPrice: 1200, bedrooms: 2, furnished: true, parking: true, reliableWater: true, mustHaves: ["price"] });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((item) => !item.isExactMatch && item.relaxedCriteria.length > 0)).toBe(true);
    expect(result[0]?.relaxedCriteria).toContain("monthly rent $1000–$1200");
  });
  it("returns an empty list when no listings are available in the supplied data", () => {
    expect(rankProperties([], { mustHaves: ["parking"] })).toEqual([]);
  });
  it("returns closest labelled alternatives when preferences have no exact match even without mustHaves", () => {
    const result = rankProperties(seedProperties, { listingType: "rent", neighbourhood: "Jigjiga Yar", minPrice: 1000, maxPrice: 1200, bedrooms: 2, furnished: true, parking: true, reliableWater: true });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((item) => !item.isExactMatch && item.unmet.length > 0)).toBe(true);
    expect(result.some((item) => item.unmet.includes("monthly rent $1000–$1200"))).toBe(true);
  });
  it("separates sale listings and filters property type", () => {
    const result = rankProperties(seedProperties, { listingType: "sale", propertyType: "apartment" });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((item) => item.property.listing_type === "sale" && item.property.property_type === "apartment")).toBe(true);
  });
  it("filters offices by square metres and ignores bedroom criteria", () => {
    const result = rankProperties(seedProperties, { propertyType: "office", minSizeSqm: 100, maxSizeSqm: 130, bedrooms: 4 });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((item) => item.property.property_type === "office" && (item.property.size_sqm ?? 0) >= 100 && (item.property.size_sqm ?? 0) <= 130)).toBe(true);
  });
  it("returns every available listing when limit is 100", () => {
    const result = rankProperties(seedProperties, { limit: 100 });
    expect(result.length).toBe(seedProperties.filter((property) => property.status === "available").length);
  });
});
