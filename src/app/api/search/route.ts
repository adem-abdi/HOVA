import { searchPropertiesTool } from "@/lib/tools/search-properties";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!rateLimit(`search:${ip}`, 30, 60_000)) return Response.json({ error: "Too many searches. Please wait a minute." }, { status: 429 });
  const body: unknown = await request.json().catch(() => null);
  const result = await searchPropertiesTool(body);
  if (result.ok) return Response.json(result);
  const backendFailure = result.error.startsWith("Property search failed:");
  return Response.json({ error: result.error }, { status: backendFailure ? 500 : 400 });
}
