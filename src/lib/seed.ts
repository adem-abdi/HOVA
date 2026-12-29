import type { Property } from "@/lib/domain";

const created = "2026-12-20T09:00:00.000Z";
const photo = "/images/property-placeholder.svg";
const housePhotos = [1,2,3,4,5,6,7,8,9,10,11,13,14,15,16,19,20,21,22,23,25,26].map((number) => `/images/properties/property-${String(number).padStart(2, "0")}.webp`);
const apartmentPhotos = ["/images/properties/property-12.webp", "/images/properties/property-24.webp"];

function suppliedImages(property: Property): string[] {
  const id = property.id;
  const number = Number(id.match(/\d+$/)?.[0] ?? 1);
  if (property.property_type === "office") {
    const officeNumber = id.startsWith("hova-sale-") ? 1 + Math.floor((number - 1) / 2) : number;
    return [`/images/office/office-${String(((officeNumber - 1) % 22) + 1).padStart(2, "0")}.webp`];
  }
  if (property.property_type === "apartment") {
    const apartmentIndex = id.startsWith("hova-sale-") ? (Math.ceil(number / 2) - 1) % 2 : (number - 1) % 2;
    return apartmentIndex === 0 ? [...apartmentPhotos] : [...apartmentPhotos].reverse();
  }
  const houseIndex = id.startsWith("hova-sale-") ? Math.floor((number - 1) / 2) : number - 1;
  return [housePhotos[houseIndex % housePhotos.length]!];
}

type PropertyOptions = Partial<Omit<Property, "id" | "title" | "neighbourhood" | "price_usd" | "bedrooms">>;

function listing(id: string, title: string, neighbourhood: Property["neighbourhood"], price: number, bedrooms: number, options: PropertyOptions = {}): Property {
  const propertyType = options.property_type ?? "house";
  return {
    id,
    title,
    description: "A fictional demonstration listing for testing HOVA. The address and details are illustrative only.",
    neighbourhood,
    address_note: "Approximate area; exact directions shared by staff after contact.",
    latitude: 9.56 + (Number(id.match(/\d+$/)?.[0] ?? 1) % 10) * 0.002,
    longitude: 44.06 + (Number(id.match(/\d+$/)?.[0] ?? 1) % 10) * 0.002,
    price_usd: price,
    listing_type: "rent",
    bedrooms,
    bathrooms: bedrooms > 2 ? 2 : 1,
    size_sqm: propertyType === "office" ? 80 : propertyType === "apartment" ? 95 : 150,
    furnished: false,
    parking: false,
    water_reliability: "unknown",
    property_type: propertyType,
    images: [photo],
    available_from: "2027-01-01",
    status: "available",
    verification_status: "verified",
    is_demo: true,
    created_at: created,
    ...options,
  };
}

const demoNeighbourhoods: Property["neighbourhood"][] = ["Jigjiga Yar", "Shacabka", "26 June", "Ahmed Dhagah", "Ibrahim Koodbuur", "New Hargeisa"];
const saleDemoListings = Array.from({ length: 25 }, (_, index) => {
  const n = index + 1;
  const apartment = n % 2 === 0;
  return listing(`hova-sale-${String(n).padStart(3, "0")}`, `Fictional ${apartment ? "apartment" : "house"} for sale ${String(n).padStart(2, "0")}`, demoNeighbourhoods[index % demoNeighbourhoods.length]!, 42000 + n * 4500, apartment ? 2 : 3, {
    listing_type: "sale", property_type: apartment ? "apartment" : "house", size_sqm: 105 + n * 6,
    bathrooms: n % 3 === 0 ? 2 : 1, furnished: n % 3 === 0, parking: true, water_reliability: "reliable", available_from: "2027-01-01",
  });
});
const officeDemoListings = Array.from({ length: 25 }, (_, index) => {
  const n = index + 1;
  return listing(`hova-office-${String(n).padStart(3, "0")}`, `Fictional office workspace ${String(n).padStart(2, "0")}`, demoNeighbourhoods[index % demoNeighbourhoods.length]!, 450 + n * 35, 0, {
    property_type: "office", size_sqm: 40 + n * 8, bathrooms: 1 + (n % 2), furnished: false, parking: n % 4 !== 0,
    water_reliability: n % 5 === 0 ? "intermittent" : "reliable", verification_status: n % 7 === 0 ? "unverified" : "verified",
  });
});

export const seedProperties: Property[] = [
  listing("hova-001", "Quiet furnished family home", "Jigjiga Yar", 480, 2, { furnished: true, parking: true, water_reliability: "reliable", available_from: "2027-01-10", description: "Fictional demo listing with furnished rooms, gated parking and reliable water." }),
  listing("hova-002", "Bright courtyard house", "Jigjiga Yar", 550, 2, { furnished: true, parking: true, water_reliability: "reliable", bathrooms: 2, available_from: "2027-01-12" }),
  listing("hova-003", "Move-in ready two bedroom", "Jigjiga Yar", 420, 2, { furnished: true, parking: true, water_reliability: "reliable", available_from: "2027-01-05" }),
  listing("hova-004", "Spacious unfurnished home", "Jigjiga Yar", 500, 2, { parking: true, water_reliability: "reliable" }),
  listing("hova-005", "Affordable furnished flat", "Jigjiga Yar", 390, 2, { furnished: true, parking: true, water_reliability: "reliable" }),
  listing("hova-006", "Garden-side family house", "Jigjiga Yar", 610, 3, { furnished: true, parking: true, water_reliability: "reliable" }),
  listing("hova-007", "Simple two-bedroom home", "Jigjiga Yar", 460, 2, { furnished: true, water_reliability: "intermittent" }),
  listing("hova-008", "Popular furnished home", "Jigjiga Yar", 520, 2, { furnished: true, parking: true, water_reliability: "reliable", status: "rented" }),
  listing("hova-009", "Unverified new listing", "Jigjiga Yar", 510, 2, { furnished: true, parking: true, water_reliability: "intermittent", verification_status: "unverified" }),
  listing("hova-010", "Family house near the market", "Shacabka", 450, 2, { furnished: true, parking: true, water_reliability: "reliable" }),
  listing("hova-011", "Sunny Shacabka residence", "Shacabka", 580, 3, { furnished: true, parking: true, water_reliability: "reliable" }),
  listing("hova-012", "Compact city home", "Shacabka", 350, 1, { furnished: true, water_reliability: "intermittent" }),
  listing("hova-013", "Modern 26 June house", "26 June", 540, 2, { furnished: true, parking: true, water_reliability: "reliable" }),
  listing("hova-014", "Two-bedroom near main road", "26 June", 470, 2, { furnished: true, parking: true, water_reliability: "intermittent" }),
  listing("hova-015", "Large 26 June family home", "26 June", 720, 3, { furnished: true, parking: true, water_reliability: "reliable" }),
  listing("hova-016", "Ahmed Dhagah residence", "Ahmed Dhagah", 490, 2, { furnished: true, parking: true, water_reliability: "reliable" }),
  listing("hova-017", "Unfurnished Ahmed Dhagah home", "Ahmed Dhagah", 400, 2, { parking: true, water_reliability: "reliable" }),
  listing("hova-018", "Reserved family house", "Ahmed Dhagah", 530, 2, { furnished: true, parking: true, water_reliability: "reliable", status: "reserved" }),
  listing("hova-019", "Koodbuur furnished house", "Ibrahim Koodbuur", 570, 2, { furnished: true, parking: true, water_reliability: "reliable" }),
  listing("hova-020", "Quiet two-bedroom", "Ibrahim Koodbuur", 440, 2, { furnished: true, parking: true }),
  listing("hova-021", "Unverified Koodbuur listing", "Ibrahim Koodbuur", 520, 2, { furnished: true, parking: true, water_reliability: "reliable", verification_status: "unverified" }),
  listing("hova-022", "New Hargeisa family home", "New Hargeisa", 600, 3, { furnished: true, parking: true, water_reliability: "reliable" }),
  listing("hova-023", "New Hargeisa two bedroom", "New Hargeisa", 480, 2, { furnished: true, parking: true, water_reliability: "reliable" }),
  listing("hova-024", "Simple New Hargeisa house", "New Hargeisa", 410, 2, { parking: true, water_reliability: "intermittent" }),
  listing("hova-025", "Unavailable courtyard house", "Shacabka", 520, 2, { furnished: true, parking: true, water_reliability: "reliable", status: "rented" }),
  listing("hova-a01", "Jigjiga Yar garden apartment", "Jigjiga Yar", 650, 2, { property_type: "apartment", furnished: true, parking: true, water_reliability: "reliable", size_sqm: 110 }),
  listing("hova-a02", "Shacabka family apartment", "Shacabka", 520, 2, { property_type: "apartment", furnished: false, parking: true, water_reliability: "reliable", size_sqm: 90 }),
  listing("hova-a03", "Central furnished apartment", "26 June", 780, 3, { property_type: "apartment", furnished: true, parking: true, water_reliability: "reliable", size_sqm: 135 }),
  listing("hova-o01", "Jigjiga Yar business office", "Jigjiga Yar", 900, 0, { property_type: "office", size_sqm: 120, parking: true, water_reliability: "reliable" }),
  listing("hova-o02", "26 June compact office", "26 June", 600, 0, { property_type: "office", size_sqm: 70, parking: true, water_reliability: "reliable" }),
  listing("hova-s01", "Verified family house for sale", "Ahmed Dhagah", 85000, 3, { listing_type: "sale", property_type: "house", size_sqm: 210, furnished: false, parking: true, water_reliability: "reliable", available_from: "2026-12-01" }),
  listing("hova-s02", "New Hargeisa courtyard house for sale", "New Hargeisa", 62000, 2, { listing_type: "sale", property_type: "house", size_sqm: 160, furnished: false, parking: true, water_reliability: "reliable", available_from: "2026-12-01" }),
  listing("hova-s03", "Jigjiga Yar apartment for sale", "Jigjiga Yar", 48000, 2, { listing_type: "sale", property_type: "apartment", size_sqm: 105, furnished: true, parking: true, water_reliability: "reliable", available_from: "2026-12-01" }),
  listing("hova-s04", "Modern Shacabka apartment for sale", "Shacabka", 72000, 3, { listing_type: "sale", property_type: "apartment", size_sqm: 145, furnished: false, parking: true, water_reliability: "reliable", available_from: "2026-12-01" }),
  listing("hova-s05", "Main road office building", "26 June", 150000, 0, { listing_type: "sale", property_type: "office", size_sqm: 260, parking: true, water_reliability: "reliable", available_from: "2026-12-01" }),
  listing("hova-s06", "Small office investment unit", "Ibrahim Koodbuur", 68000, 0, { listing_type: "sale", property_type: "office", size_sqm: 95, parking: true, water_reliability: "reliable", available_from: "2026-12-01" }),
  ...saleDemoListings,
  ...officeDemoListings,
].map((property) => ({ ...property, images: suppliedImages(property) }));
