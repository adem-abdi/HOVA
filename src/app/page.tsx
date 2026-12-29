import { getRepository } from "@/lib/repository";
import type { Property } from "@/lib/domain";
import HomeClient from "./home-client";

export const dynamic = "force-dynamic";

export default async function Home() {
  let recommendations: Property[] = [];
  try {
    const homes = (await getRepository().listProperties()).filter((property) => property.status === "available" && property.property_type !== "office");
    recommendations = homes.sort((a, b) => Number(b.verification_status === "verified") - Number(a.verification_status === "verified") || b.created_at.localeCompare(a.created_at)).slice(0, 6);
  } catch {
    recommendations = [];
  }
  return <HomeClient recommendations={recommendations} />;
}
