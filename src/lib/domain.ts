import { z } from "zod";

export const waterReliabilitySchema = z.enum(["reliable", "intermittent", "unknown"]);
export const propertyStatusSchema = z.enum(["available", "reserved", "rented"]);
export const verificationStatusSchema = z.enum(["verified", "unverified"]);
export const listingTypeSchema = z.enum(["rent", "sale"]);
export const propertyTypeSchema = z.enum(["house", "apartment", "office"]);
export const viewingStatusSchema = z.enum(["pending", "confirmed", "declined"]);

export const propertySchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string(),
  neighbourhood: z.string().min(1),
  address_note: z.string(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  price_usd: z.number().positive(),
  listing_type: listingTypeSchema,
  bedrooms: z.number().int().nonnegative(),
  bathrooms: z.number().int().nonnegative(),
  size_sqm: z.number().positive().optional(),
  furnished: z.boolean(),
  parking: z.boolean(),
  water_reliability: waterReliabilitySchema,
  property_type: propertyTypeSchema,
  images: z.array(z.string()),
  available_from: z.string(),
  status: propertyStatusSchema,
  verification_status: verificationStatusSchema,
  is_demo: z.boolean(),
  created_at: z.string(),
});

export type Property = z.infer<typeof propertySchema>;

export const viewingRequestSchema = z.object({
  id: z.string().min(1),
  property_id: z.string().min(1),
  customer_name: z.string().min(2).max(100),
  phone: z.string().min(7).max(30),
  preferred_date: z.string(),
  preferred_time: z.string(),
  note: z.string().max(500),
  status: viewingStatusSchema,
  idempotency_key: z.string().min(8).max(100),
  created_at: z.string(),
});
export type ViewingRequest = z.infer<typeof viewingRequestSchema>;

export const neighbourhoods = [
  "Jigjiga Yar", "Shacabka", "26 June", "Ahmed Dhagah", "Ibrahim Koodbuur", "New Hargeisa",
] as const;
