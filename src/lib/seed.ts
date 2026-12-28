import type { Property } from "@/lib/domain";

const created = "2026-12-20T09:00:00.000Z";
const photo = "/images/property-placeholder.svg";
function home(id: string, title: string, neighbourhood: Property["neighbourhood"], rent: number, bedrooms: number, options: Partial<Property> = {}): Property {
  return {
    id, title, description: "A fictional demonstration home for testing HOVA. The address and details are illustrative only.",
    neighbourhood, address_note: "Approximate area; exact directions shared by staff after contact.",
    latitude: 9.56 + (Number(id.slice(-1)) || 1) * 0.002, longitude: 44.06 + (Number(id.slice(-1)) || 1) * 0.002,
    monthly_rent_usd: rent, bedrooms, bathrooms: bedrooms > 2 ? 2 : 1, furnished: false, parking: false,
    water_reliability: "unknown", property_type: "House", images: [photo], available_from: "2027-01-01",
    status: "available", verification_status: "verified", is_demo: true, created_at: created, ...options,
  };
}

export const seedProperties: Property[] = [
  home("hova-001", "Quiet furnished family home", "Jigjiga Yar", 480, 2, { furnished: true, parking: true, water_reliability: "reliable", available_from: "2027-01-10", description: "Fictional demo listing with furnished rooms, gated parking and reliable water." }),
  home("hova-002", "Bright courtyard house", "Jigjiga Yar", 550, 2, { furnished: true, parking: true, water_reliability: "reliable", bathrooms: 2, available_from: "2027-01-12" }),
  home("hova-003", "Move-in ready two bedroom", "Jigjiga Yar", 420, 2, { furnished: true, parking: true, water_reliability: "reliable", available_from: "2027-01-05" }),
  home("hova-004", "Spacious unfurnished home", "Jigjiga Yar", 500, 2, { furnished: false, parking: true, water_reliability: "reliable" }),
  home("hova-005", "Affordable furnished flat", "Jigjiga Yar", 390, 2, { furnished: true, parking: true, water_reliability: "reliable" }),
  home("hova-006", "Garden-side family house", "Jigjiga Yar", 610, 3, { furnished: true, parking: true, water_reliability: "reliable" }),
  home("hova-007", "Simple two-bedroom home", "Jigjiga Yar", 460, 2, { furnished: true, parking: false, water_reliability: "intermittent" }),
  home("hova-008", "Popular furnished home", "Jigjiga Yar", 520, 2, { furnished: true, parking: true, water_reliability: "reliable", status: "rented" }),
  home("hova-009", "Unverified new listing", "Jigjiga Yar", 510, 2, { furnished: true, parking: true, water_reliability: "intermittent", verification_status: "unverified" }),
  home("hova-010", "Family house near the market", "Shacabka", 450, 2, { furnished: true, parking: true, water_reliability: "reliable" }),
  home("hova-011", "Sunny Shacabka residence", "Shacabka", 580, 3, { furnished: true, parking: true, water_reliability: "reliable" }),
  home("hova-012", "Compact city home", "Shacabka", 350, 1, { furnished: true, parking: false, water_reliability: "intermittent" }),
  home("hova-013", "Modern 26 June house", "26 June", 540, 2, { furnished: true, parking: true, water_reliability: "reliable" }),
  home("hova-014", "Two-bedroom near main road", "26 June", 470, 2, { furnished: true, parking: true, water_reliability: "intermittent" }),
  home("hova-015", "Large 26 June family home", "26 June", 720, 3, { furnished: true, parking: true, water_reliability: "reliable" }),
  home("hova-016", "Ahmed Dhagah residence", "Ahmed Dhagah", 490, 2, { furnished: true, parking: true, water_reliability: "reliable" }),
  home("hova-017", "Unfurnished Ahmed Dhagah home", "Ahmed Dhagah", 400, 2, { furnished: false, parking: true, water_reliability: "reliable" }),
  home("hova-018", "Reserved family house", "Ahmed Dhagah", 530, 2, { furnished: true, parking: true, water_reliability: "reliable", status: "reserved" }),
  home("hova-019", "Koodbuur furnished house", "Ibrahim Koodbuur", 570, 2, { furnished: true, parking: true, water_reliability: "reliable" }),
  home("hova-020", "Quiet two-bedroom", "Ibrahim Koodbuur", 440, 2, { furnished: true, parking: true, water_reliability: "unknown" }),
  home("hova-021", "Unverified Koodbuur listing", "Ibrahim Koodbuur", 520, 2, { furnished: true, parking: true, water_reliability: "reliable", verification_status: "unverified" }),
  home("hova-022", "New Hargeisa family home", "New Hargeisa", 600, 3, { furnished: true, parking: true, water_reliability: "reliable" }),
  home("hova-023", "New Hargeisa two bedroom", "New Hargeisa", 480, 2, { furnished: true, parking: true, water_reliability: "reliable" }),
  home("hova-024", "Simple New Hargeisa house", "New Hargeisa", 410, 2, { furnished: false, parking: true, water_reliability: "intermittent" }),
  home("hova-025", "Unavailable courtyard house", "Shacabka", 520, 2, { furnished: true, parking: true, water_reliability: "reliable", status: "rented" }),
].map((property) => ({ ...property, is_demo: true }));
