import { z } from "zod";
import { getRepository } from "@/lib/repository";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const params = z.object({ id: z.string().min(1).max(100) }).safeParse(await context.params);
  if (!params.success) return Response.json({ error: "Invalid property ID." }, { status: 400 });
  try {
    const property = await getRepository().getProperty(params.data.id);
    return property ? Response.json({ property }) : Response.json({ error: "Property not found." }, { status: 404 });
  } catch { return Response.json({ error: "Could not load property." }, { status: 500 }); }
}
