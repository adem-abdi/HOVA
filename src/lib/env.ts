import { z } from "zod";

const envSchema = z.object({
  OPENROUTER_API_KEY: z.string().optional().default(""),
  MODEL: z.string().default("nvidia/nemotron-3.5-super-vl:free"),
  FALLBACK_MODEL: z.string().default("z-ai/glm-5.3:free"),
  SUPABASE_URL: z.union([z.string().url(), z.literal("")]).optional().default(""),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional().default(""),
  NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: z.string().optional().default(""),
  ADMIN_PASSWORD: z.string().optional().default(""),
  SESSION_SECRET: z.string().optional().default(""),
});

export const env = envSchema.parse({
  OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY,
  MODEL: process.env.MODEL,
  FALLBACK_MODEL: process.env.FALLBACK_MODEL,
  SUPABASE_URL: process.env.SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
  SESSION_SECRET: process.env.SESSION_SECRET,
});
