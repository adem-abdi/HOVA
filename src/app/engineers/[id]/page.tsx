import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, MapPin, ShieldCheck } from "lucide-react";
import { notFound } from "next/navigation";
import { AskHovaButton } from "@/components/ask-hova-button";
import { getEngineerRepository } from "@/lib/repository";
import type { Language } from "@/lib/dictionary";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ lang?: string | string[] }>;
};
const specialties: Record<string, [string, string]> = {
  civil: ["Civil engineer", "Injineer madani ah"],
  structural: ["Structural engineer", "Injineer dhisme"],
  architectural: ["Architectural engineer", "Injineer naqshad"],
  electrical: ["Electrical engineer", "Injineer koronto"],
  water_plumbing: ["Water & plumbing", "Biyo iyo tuubooyin"],
};
const projectTypes: Record<string, [string, string]> = {
  residential: ["Residential", "Guryo"],
  commercial: ["Commercial", "Ganacsi"],
  infrastructure: ["Infrastructure", "Kaabayaal"],
  renovation: ["Renovation", "Dib-u-habayn"],
  water_plumbing: ["Water & plumbing", "Biyo iyo tuubooyin"],
};

export default async function EngineerDetailPage({ params, searchParams }: PageProps) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const language: Language = query.lang === "so" ? "so" : "en";
  const so = language === "so";
  const engineer = await getEngineerRepository().getEngineer(id);
  if (!engineer) notFound();
  const hasPhoto = Boolean(engineer.photo) && !engineer.photo.includes("engineer-placeholder");
  const initials = engineer.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  const prompt = so ? `Ii sheeg mashaariicda injineer ${engineer.name}.` : `Tell me about engineer ${engineer.name} and their projects.`;

  return <main className="page-shell">
    <section className="engineer-profile">
      <Link className="back-link" href={`/engineers?lang=${language}`}><ArrowLeft size={16} />{so ? "Ku noqo injineerrada" : "Back to engineers"}</Link>
      <div className="profile-header">
        <div className="profile-portrait">{hasPhoto ? <Image src={engineer.photo} width={720} height={720} unoptimized alt={engineer.name} /> : <span className="engineer-initials" aria-label={so ? "Sawir ma jiro" : "No profile photo"}>{initials}</span>}</div>
        <div className="profile-copy">
          <span className="eyebrow">{specialties[engineer.specialty]?.[so ? 1 : 0] ?? (so ? "Injineer" : "Engineer")} · {so ? "Xogta profile-ka waa tijaabo" : "Demo profile"}</span>
          <h1>{engineer.name}</h1>
          <div className="profile-facts"><span><MapPin size={15} />{engineer.neighbourhood}</span><span>{engineer.years_experience} {so ? "sano oo khibrad ah" : "years of experience"}</span>{engineer.verified && <span><ShieldCheck size={15} />{so ? "La xaqiijiyay" : "Verified demo data"}</span>}</div>
          <p className="stars">★ {engineer.rating.toFixed(1)} <span>({engineer.review_count} {so ? "dib-u-eegis tijaabo ah" : "demo reviews"})</span></p>
          <p className="profile-bio">{engineer.short_bio}</p>
          <AskHovaButton prompt={prompt}>{so ? "Weydii HOVA injineerkan" : "Ask HOVA about this engineer"}</AskHovaButton>
        </div>
      </div>
      <div className="profile-section"><div className="section-heading"><div><span className="eyebrow">{so ? "SHAQO TUSAALO AH" : "DEMO WORK"}</span><h2>{so ? "Mashaariic la xushay" : "Selected projects"}</h2></div><p>{so ? "Tusaalooyinkan waxay muujiyaan noocyada shaqada." : "Illustrative examples of project types and experience."}</p></div>
        {engineer.projects.length ? <div className="project-grid">{engineer.projects.map((project) => {
          const image = project.images.find(Boolean) ?? "/images/property-placeholder.svg";
          return <article className="project-card" key={project.id}><Image src={image} width={700} height={460} unoptimized alt={project.title} /><div><span className="eyebrow">{projectTypes[project.type]?.[so ? 1 : 0] ?? project.type} · {project.year}</span><h3>{project.title}</h3><p>{project.description}</p><p className="location"><MapPin size={14} />{project.location}</p></div></article>;
        })}</div> : <div className="state-card"><p>{so ? "Mashaariic tusaale ah hadda ma jiraan." : "No project examples are available yet."}</p></div>}
      </div>
    </section>
  </main>;
}
