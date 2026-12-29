import { convertToModelMessages, isStepCount, streamText, tool, type UIMessage } from "ai";
import { z } from "zod";
import { env } from "@/lib/env";
import { getConfiguredAIModel } from "@/lib/ai/provider";
import { buildAgentPrompt } from "@/lib/agent-prompt";
import { rateLimit } from "@/lib/rate-limit";
import { searchPropertiesInput, searchPropertiesTool } from "@/lib/tools/search-properties";
import { getPropertyDetailsInput, getPropertyDetailsTool } from "@/lib/tools/get-property-details";
import { comparePropertiesInput, comparePropertiesTool } from "@/lib/tools/compare-properties";
import { checkAvailabilityInput, checkAvailabilityTool } from "@/lib/tools/check-availability";
import { prepareViewingRequestInput, prepareViewingRequestTool } from "@/lib/tools/prepare-viewing-request";
import { parseHousingIntent, type SearchArguments } from "@/lib/search-intent";
import { detectLanguage } from "@/lib/dictionary";
import { searchEngineersInput, searchEngineersTool } from "@/lib/tools/search-engineers";
import { getEngineerDetailsInput, getEngineerDetailsTool } from "@/lib/tools/get-engineer-details";
import { compareEngineersInput, compareEngineersTool } from "@/lib/tools/compare-engineers";

export const maxDuration = 60;
const requestSchema = z.object({ messages: z.array(z.unknown()).min(1).max(30) });
const userMessageSchema = z.object({ id: z.string().max(100).optional(), role: z.literal("user"), parts: z.array(z.object({ type: z.literal("text"), text: z.string().max(2000) })).min(1) });

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!rateLimit(`chat:${ip}`, 10, 60_000)) return Response.json({ error: "Too many messages. Please wait a minute." }, { status: 429 });
  let body: z.infer<typeof requestSchema>;
  try {
    const raw: unknown = await request.json();
    const parsed = requestSchema.safeParse(raw);
    if (!parsed.success) return Response.json({ error: "Invalid chat request." }, { status: 400 });
    body = parsed.data;
  } catch { return Response.json({ error: "Invalid request body." }, { status: 400 }); }
  const lastMessage = body.messages.at(-1);
  if (typeof lastMessage !== "object" || lastMessage === null || (lastMessage as { role?: unknown }).role !== "user") return Response.json({ error: "A new user message is required." }, { status: 400 });
  const userHistory = body.messages.filter((message) => typeof message === "object" && message !== null && (message as { role?: unknown }).role === "user");
  const validatedHistory = z.array(userMessageSchema).max(15).safeParse(userHistory);
  if (!validatedHistory.success) return Response.json({ error: "Each message must contain plain text up to 2,000 characters." }, { status: 400 });
  const latestText = validatedHistory.data.at(-1)?.parts.map((part) => part.text).join(" ") ?? "";
  if (!latestText.trim() || latestText.length > 2000) return Response.json({ error: "Message must be between 1 and 2,000 characters." }, { status: 400 });
  if (!env.AI_API_KEY) return Response.json({ error: "AI chat is not configured yet. Use manual search below, or add an AI provider key to .env.local." }, { status: 503 });

  // Never replay client-supplied assistant/tool parts; those could be forged property facts.
  const parsedMessages = validatedHistory.data.map((message, index) => ({ id: message.id ?? `user-${index}`, role: "user" as const, parts: message.parts } satisfies UIMessage));
  const language = detectLanguage(latestText);
  let searchUsed = false;
  const searchOnce = async (input: unknown) => {
    if (searchUsed) {
      console.warn("HOVA blocked repeated search_properties call in one user turn");
      return { ok: false as const, error: "You already searched once for this user message. Use the existing search results to answer now; do not search again." };
    }
    searchUsed = true;
    const modelArgs = searchPropertiesInput.safeParse(input);
    const parsed = parseHousingIntent(latestText, modelArgs.success ? modelArgs.data as SearchArguments : {});
    return searchPropertiesTool(parsed.args);
  };
  const result = streamText({
    model: getConfiguredAIModel(),
    instructions: buildAgentPrompt(language),
    messages: await convertToModelMessages(parsedMessages),
    stopWhen: isStepCount(5),
    maxRetries: 1,
    tools: {
      search_properties: tool({ description: "Search available rent or sale properties once. Filter by listing type (rent or sale), house/apartment/office type, price, and office size in square metres; bedrooms do not filter offices. Set sortBy to match, price_asc, or price_desc as requested. Use limit 1 for a singular price question, limit 3 for plural, and limit 100 to list all. Return closest alternatives with unmet criteria when exact matches do not exist.", inputSchema: searchPropertiesInput, execute: searchOnce }),
      get_property_details: tool({ description: "Fetch a property's exact database record and location.", inputSchema: getPropertyDetailsInput, execute: getPropertyDetailsTool }),
      compare_properties: tool({ description: "Compare two to four property database records side by side.", inputSchema: comparePropertiesInput, execute: comparePropertiesTool }),
      check_availability: tool({ description: "Read the latest status of a property before discussing a viewing.", inputSchema: checkAvailabilityInput, execute: checkAvailabilityTool }),
      prepare_viewing_request: tool({ description: "Prepare a rental or buyer viewing-request draft and open the human confirmation form; this never writes a request and does not process payment.", inputSchema: prepareViewingRequestInput, execute: prepareViewingRequestTool }),
      search_engineers: tool({ description: "Search ranked HOVA engineer profiles. Use limit 1 for a singular best engineer and up to 3 for plural requests.", inputSchema: searchEngineersInput, execute: searchEngineersTool }),
      get_engineer_details: tool({ description: "Fetch one engineer's profile and projects.", inputSchema: getEngineerDetailsInput, execute: getEngineerDetailsTool }),
      compare_engineers: tool({ description: "Compare two to four engineer profiles.", inputSchema: compareEngineersInput, execute: compareEngineersTool }),
    },
    onError: () => console.error("HOVA model stream failed"),
  });
  return result.toUIMessageStreamResponse({ headers: { "Cache-Control": "no-cache" } });
}
