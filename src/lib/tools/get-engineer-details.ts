import { z } from "zod";
import { getEngineerRepository } from "@/lib/repository";
export const getEngineerDetailsInput = z.object({ id: z.string().min(1).max(100), name: z.string().max(100).optional() });
export async function getEngineerDetailsTool(raw: unknown) { const parsed = getEngineerDetailsInput.safeParse(raw); if (!parsed.success) return { ok: false as const, error: "Invalid engineer details request." }; try { const engineer = await getEngineerRepository().getEngineer(parsed.data.id); return engineer ? { ok: true as const, data: engineer } : { ok: false as const, error: "Engineer not found." }; } catch (error) { return { ok: false as const, error: `Engineer details failed: ${error instanceof Error ? error.message : "Unknown database error"}` }; } }
