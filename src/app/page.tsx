import { getEngineerRepository, getRepository } from "@/lib/repository";
import { rankEngineers } from "@/lib/engineer-ranking";
import type { Engineer, Property } from "@/lib/domain";
import type { Language } from "@/lib/dictionary";
import HomeClient from "./home-client";

export const dynamic = "force-dynamic";

type HomeProps = { searchParams: Promise<{ lang?: string | string[] }> };

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;
  const language: Language = params.lang === "so" ? "so" : "en";
  let recommendations: Property[] = [];
  let engineers: Engineer[] = [];
  try {
    const available = (await getRepository().listProperties()).filter((property) => property.status === "available" && property.property_type !== "office");
    const priority = (a: Property, b: Property) => Number(b.verification_status === "verified") - Number(a.verification_status === "verified") || b.created_at.localeCompare(a.created_at);
    const rentals = available.filter((property) => property.listing_type === "rent").sort(priority).slice(0, 3);
    const sales = available.filter((property) => property.listing_type === "sale").sort(priority).slice(0, 3);
    recommendations = Array.from({ length: Math.max(rentals.length, sales.length) }, (_, index) => [rentals[index], sales[index]])
      .flat()
      .filter((property): property is Property => Boolean(property))
      .slice(0, 6);
  } catch {
    recommendations = [];
  }
  try {
    engineers = rankEngineers(await getEngineerRepository().listEngineers(), { sortBy: "rating" }).slice(0, 3);
  } catch {
    engineers = [];
  }
  return <HomeClient recommendations={recommendations} engineers={engineers} language={language} />;
}
