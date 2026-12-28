import { comparePropertiesTool } from "@/lib/tools/compare-properties";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!rateLimit(`compare:${ip}`, 20, 60_000)) return Response.json({ error: "Too many comparisons. Please wait a minute." }, { status: 429 });
  const body: unknown = await request.json().catch(() => null);
  const result = await comparePropertiesTool(body);
  return result.ok ? Response.json(result) : Response.json({ error: result.error }, { status: 400 });
}
