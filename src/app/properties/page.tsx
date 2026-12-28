import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, BedDouble, MapPin } from "lucide-react";
import { getRepository } from "@/lib/repository";
import type { Property } from "@/lib/domain";

export const dynamic = "force-dynamic";

export default async function PropertiesPage() {
  let homes: Property[] = [];
  let error = "";
  try {
    homes = (await getRepository().listProperties()).filter((property) => property.status === "available");
  } catch (cause) {
    error = cause instanceof Error ? cause.message : "Could not load homes from the database.";
  }

  return <main className="page-shell">
    <header className="topbar"><Link className="brand" href="/"><span className="brand-mark">H</span>HOVA</Link><Link href="/" className="back-link"><ArrowLeft size={15}/> Back to search</Link><span className="city-pill">Hargeisa · Available rentals</span></header>
    <section className="detail-page">
      <div className="eyebrow">AVAILABLE RENTALS</div>
      <h1>Homes in Hargeisa</h1>
      <p className="detail-description">Showing all currently available listings from the configured property database. Demo listings are fictional and locations are approximate.</p>
      {error ? <p className="tool-error" role="alert">Database error: {error}</p> : homes.length === 0 ? <p className="tool-error" role="status">No available homes were returned by the database. Check that this app is connected to the Supabase project containing your properties.</p> : <>
        <p className="result-label">{homes.length} available {homes.length === 1 ? "home" : "homes"}</p>
        <div className="tool-results">{homes.map((home) => <PropertyListing key={home.id} home={home}/>)}</div>
      </>}
    </section>
    <footer><Link className="brand" href="/"><span className="brand-mark">H</span>HOVA</Link><span>Hargeisa rental search</span></footer>
  </main>;
}

function PropertyListing({ home }: { home: Property }) {
  return <article className="property-card">
    <Link className="card-image" href={`/properties/${home.id}`}><Image src={home.images[0] ?? "/images/property-placeholder.svg"} width={1200} height={800} unoptimized alt="Property listing image"/>{home.is_demo && <span className="demo-badge">Demo data</span>}</Link>
    <div className="card-content"><div className="card-title-row"><div><h2>{home.title}</h2><p className="location"><MapPin size={14}/>{home.neighbourhood}</p></div><strong className="rent">${home.monthly_rent_usd}<small>/mo</small></strong></div>
      <div className="facts"><span><BedDouble size={15}/>{home.bedrooms} beds</span><span>{home.bathrooms} baths</span><span>{home.furnished ? "Furnished" : "Unfurnished"}</span><span>{home.parking ? "Parking" : "No parking"}</span><span>{home.water_reliability} water</span></div>
      <p className="match-note">Available from {home.available_from} · {home.verification_status === "verified" ? "Verified" : "Not verified"}</p>
      <Link className="maps-link" href={`/properties/${home.id}`}>View home details</Link>
    </div>
  </article>;
}
