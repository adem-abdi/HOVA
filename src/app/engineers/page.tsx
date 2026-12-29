/* eslint-disable react-hooks/error-boundaries -- server data fallback intentionally renders an error state. */
import Image from "next/image";
import Link from "next/link";
import { getEngineerRepository } from "@/lib/repository";
import { rankEngineers } from "@/lib/engineer-ranking";
import { engineerSpecialtySchema } from "@/lib/domain";

export const dynamic = "force-dynamic";
const labels: Record<string, string> = { civil: "Civil", structural: "Structural", architectural: "Architectural", electrical: "Electrical", water_plumbing: "Water & plumbing" };
export default async function EngineersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams; const value = (key: string) => typeof params[key] === "string" ? params[key] as string : "";
  const name = value("name"); const specialty = engineerSpecialtySchema.safeParse(value("specialty")); const area = value("area"); const sortBy = value("sort") === "experience" ? "experience" : "rating";
  try {
    const engineers = rankEngineers(await getEngineerRepository().listEngineers(), { name: name || undefined, specialty: specialty.success ? specialty.data : undefined, neighbourhood: area || undefined, sortBy });
    return <main className="page-shell"><section className="directory-hero"><span className="eyebrow">Trusted local expertise</span><h1>Find an engineer for your next project</h1><p>Browse fictional demo profiles ranked using review confidence, experience, and verified credentials.</p></section><form className="engineer-filters"><input name="name" defaultValue={name} placeholder="Search by name"/><select name="specialty" defaultValue={value("specialty")}><option value="">All specialties</option>{Object.entries(labels).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select><input name="area" defaultValue={area} placeholder="Area, e.g. 26 June"/><select name="sort" defaultValue={sortBy}><option value="rating">Top rated</option><option value="experience">Most experienced</option></select><button className="search-button">Apply filters</button></form>{engineers.length === 0 ? <section className="empty-state"><h2>No engineers found</h2><p>Try a broader name, specialty, or area search.</p></section> : <section className="engineer-grid">{engineers.map((engineer) => <article className="engineer-card" key={engineer.id}><Link href={`/engineers/${engineer.id}`}><Image src={engineer.photo} width={180} height={180} unoptimized alt={`${engineer.name} profile`} /><div className="engineer-card-body"><div className="card-title-row"><h2>{engineer.name}</h2>{engineer.verified && <span className="verify">Verified</span>}</div><p className="specialty">{labels[engineer.specialty]} engineer · {engineer.neighbourhood}</p><p className="stars">★ {engineer.rating.toFixed(1)} <span>({engineer.review_count} demo reviews)</span></p><p>{engineer.years_experience} years experience</p><span className="demo-badge">Demo profile</span></div></Link></article>)}</section>}</main>;
  } catch { return <main className="page-shell"><section className="empty-state"><h1>Engineers are temporarily unavailable</h1><p>Please try again shortly.</p></section></main>; }
}
