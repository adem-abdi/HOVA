import Image from "next/image";
import Link from "next/link";
import { MapPin, ShieldCheck } from "lucide-react";
import type { Engineer } from "@/lib/domain";
import type { Language } from "@/lib/dictionary";

const specialties: Record<Engineer["specialty"], [string, string]> = {
  civil: ["Civil engineer", "Injineer madani ah"],
  structural: ["Structural engineer", "Injineer dhisme"],
  architectural: ["Architectural engineer", "Injineer naqshad"],
  electrical: ["Electrical engineer", "Injineer koronto"],
  water_plumbing: ["Water & plumbing", "Biyo iyo tuubooyin"],
};

export function EngineerCard({ engineer, language }: { engineer: Engineer; language: Language }) {
  const hasPhoto = Boolean(engineer.photo) && !engineer.photo.includes("engineer-placeholder");
  const initials = engineer.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  return (
    <Link className="engineer-card" href={`/engineers/${encodeURIComponent(engineer.id)}?lang=${language}`}>
      <div className="engineer-card-media">
        {hasPhoto ? <Image src={engineer.photo} width={420} height={360} unoptimized alt={engineer.name} /> : <span className="engineer-initials" aria-label={language === "so" ? "Sawir ma jiro" : "No profile photo"}>{initials}</span>}
        {engineer.is_demo && <span className="demo-badge">{language === "so" ? "Xog tijaabo ah" : "Demo profile"}</span>}
      </div>
      <div className="engineer-card-body">
        <div className="engineer-card-title"><h2>{engineer.name}</h2>{engineer.verified && <span className="verify"><ShieldCheck size={14} />{language === "so" ? "La xaqiijiyay" : "Verified"}</span>}</div>
        <p className="specialty">{specialties[engineer.specialty][language === "so" ? 1 : 0]}</p>
        <p className="engineer-area"><MapPin size={14} />{engineer.neighbourhood}</p>
        <p className="stars" aria-label={`${engineer.rating.toFixed(1)} ${language === "so" ? "xiddig" : "stars"}`}>★ {engineer.rating.toFixed(1)} <span>({engineer.review_count} {language === "so" ? "dib-u-eegis tijaabo ah" : "demo reviews"})</span></p>
        <span className="engineer-years">{engineer.years_experience} {language === "so" ? "sano oo khibrad ah" : "years of experience"}</span>
        <span className="engineer-card-link">{language === "so" ? "Eeg mashaariicda" : "View projects"}<span aria-hidden="true"> ↗</span></span>
      </div>
    </Link>
  );
}
