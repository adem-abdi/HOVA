import { z } from "zod";

const envSchema = z.object({
  AI_PROVIDER: z.enum(["openrouter", "openai", "anthropic"]).default("openrouter"),
  AI_API_KEY: z.string().optional().default(""),
  AI_MODEL: z.string().optional().default(""),
  AI_FALLBACK_MODEL: z.string().optional().default(""),
  SUPABASE_URL: z.union([z.string().url(), z.literal("")]).optional().default(""),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional().default(""),
  NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: z.string().optional().default(""),
  ADMIN_PASSWORD: z.string().optional().default(""),
  SESSION_SECRET: z.string().optional().default(""),
});

export const env = envSchema.parse({
  AI_PROVIDER: process.env.AI_PROVIDER,
  AI_API_KEY: process.env.AI_API_KEY,
  AI_MODEL: process.env.AI_MODEL,
  AI_FALLBACK_MODEL: process.env.AI_FALLBACK_MODEL,
  SUPABASE_URL: process.env.SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
  SESSION_SECRET: process.env.SESSION_SECRET,
});
