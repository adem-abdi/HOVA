import { EngineerCard } from "@/components/engineer-card";
import { engineerSpecialtySchema } from "@/lib/domain";
import { getEngineerRepository } from "@/lib/repository";
import { rankEngineers } from "@/lib/engineer-ranking";
import type { Language } from "@/lib/dictionary";

export const dynamic = "force-dynamic";

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };
const labels: Record<string, [string, string]> = {
  civil: ["Civil engineer", "Injineer madani ah"],
  structural: ["Structural engineer", "Injineer dhisme"],
  architectural: ["Architectural engineer", "Injineer naqshad"],
  electrical: ["Electrical engineer", "Injineer koronto"],
  water_plumbing: ["Water & plumbing", "Biyo iyo tuubooyin"],
};

export default async function EngineersPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const value = (key: string) => typeof params[key] === "string" ? params[key] as string : "";
  const language: Language = value("lang") === "so" ? "so" : "en";
  const so = language === "so";
  const name = value("name");
  const specialtyValue = value("specialty");
  const specialty = engineerSpecialtySchema.safeParse(specialtyValue);
  const area = value("area");
  const sortBy = value("sort") === "experience" ? "experience" : "rating";

  const engineers = rankEngineers(await getEngineerRepository().listEngineers(), {
    name: name || undefined,
    specialty: specialty.success ? specialty.data : undefined,
    neighbourhood: area || undefined,
    sortBy,
  });
  return <main className="page-shell">
      <section className="directory-hero"><span className="eyebrow">{so ? "XIRFAD DEGAAN" : "TRUSTED LOCAL EXPERTISE"}</span><h1>{so ? "Raadi injineer ku habboon mashruucaaga" : "Find an engineer for your next project"}</h1><p>{so ? "Eeg profiles tijaabo ah oo lagu kala sarreysiiyey qiimayn, khibrad iyo xaqiijin." : "Browse fictional demo profiles ranked by rating confidence, experience, and verification."}</p></section>
      <form className="engineer-filters" method="get" action="/engineers">
        <input type="hidden" name="lang" value={language} />
        <label className="sr-only" htmlFor="engineer-name">{so ? "Magaca injineerka" : "Engineer name"}</label><input id="engineer-name" name="name" type="search" defaultValue={name} placeholder={so ? "Magaca injineerka" : "Search by name"} />
        <label className="sr-only" htmlFor="engineer-specialty">{so ? "Takhasus" : "Specialty"}</label><select id="engineer-specialty" name="specialty" defaultValue={specialty.success ? specialty.data : ""}><option value="">{so ? "Dhammaan takhasusyada" : "All specialties"}</option>{Object.entries(labels).map(([key, pair]) => <option key={key} value={key}>{pair[so ? 1 : 0]}</option>)}</select>
        <label className="sr-only" htmlFor="engineer-area">{so ? "Xaafad" : "Neighbourhood"}</label><input id="engineer-area" name="area" defaultValue={area} placeholder={so ? "Xaafad, tusaale 26 June" : "Neighbourhood, e.g. 26 June"} />
        <label className="sr-only" htmlFor="engineer-sort">{so ? "Kala saar" : "Sort by"}</label><select id="engineer-sort" name="sort" defaultValue={sortBy}><option value="rating">{so ? "Qiimaynta ugu sarreysa" : "Top rated"}</option><option value="experience">{so ? "Khibradda ugu badan" : "Most experienced"}</option></select>
        <button className="search-button" type="submit">{so ? "Raadi" : "Apply filters"}</button>
      </form>
      <p className="directory-result-count">{engineers.length} {so ? "profile oo tijaabo ah" : engineers.length === 1 ? "demo profile" : "demo profiles"}</p>
      {engineers.length === 0
        ? <section className="empty-state"><h2>{so ? "Injineer lama helin" : "No engineers found"}</h2><p>{so ? "Isku day magac, takhasus ama xaafad kale." : "Try a broader name, specialty, or neighbourhood search."}</p></section>
        : <section className="engineer-grid" aria-label={so ? "Injineerrada la heli karo" : "Available engineers"}>{engineers.map((engineer) => <EngineerCard key={engineer.id} engineer={engineer} language={language} />)}</section>}
  </main>;
}
