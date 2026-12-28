import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, BedDouble, MapPin } from "lucide-react";
import { getRepository } from "@/lib/repository";
import type { Property } from "@/lib/domain";
import { t, translateError, type Language } from "@/lib/dictionary";

export const dynamic = "force-dynamic";

export default async function PropertiesPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const language: Language = (await searchParams).lang === "so" ? "so" : "en";
  let homes: Property[] = [];
  let error = "";
  try {
    homes = (await getRepository().listProperties()).filter((property) => property.status === "available");
  } catch (cause) {
    error = translateError(cause instanceof Error ? cause.message : "Could not load homes from the database.",language);
  }

  return <main className="page-shell">
    <header className="topbar"><Link className="brand" href="/"><span className="brand-mark">H</span>HOVA</Link><Link href="/" className="back-link"><ArrowLeft size={15}/> {t(language,"backToSearch")}</Link><span className="city-pill">{t(language,"cityRegion")} · {t(language,"availableListings")}</span></header>
    <section className="detail-page">
      <div className="eyebrow">{t(language,"availableListings")}</div>
      <h1>{t(language,"availableProperties")}</h1>
      <p className="detail-description">{t(language,"showingDatabase")}</p>
      {error ? <p className="tool-error" role="alert">{t(language,"databasePrefix")}: {error}</p> : homes.length === 0 ? <p className="tool-error" role="status">{t(language,"databaseReturnedNone")}</p> : <>
        <p className="result-label">{homes.length} {t(language,"showingCount")}</p>
        <div className="tool-results">{homes.map((home) => <PropertyListing key={home.id} home={home} language={language}/>)}</div>
      </>}
    </section>
    <footer><Link className="brand" href="/"><span className="brand-mark">H</span>HOVA</Link><span>{t(language,"footerNote")}</span></footer>
  </main>;
}

function PropertyListing({ home, language }: { home: Property; language: Language }) {
  return <article className="property-card">
    <Link className="card-image" href={`/properties/${home.id}`}><Image src={home.images[0] ?? "/images/property-placeholder.svg"} width={1200} height={800} unoptimized alt={t(language,"propertyImageAlt")}/>{home.is_demo && <span className="demo-badge">{t(language,"demo")}</span>}</Link>
    <div className="card-content"><div className="card-title-row"><div><h2>{home.title}</h2><p className="location"><MapPin size={14}/>{home.neighbourhood}</p></div><strong className="rent">${home.price_usd}<small>{home.listing_type === "rent" ? t(language,"monthly") : t(language,"salePrice")}</small></strong></div>
      <div className="facts"><span>{t(language,home.property_type)}</span>{home.property_type === "office" ? <span>{home.size_sqm ?? "—"} {t(language,"squareMetres")}</span> : <span><BedDouble size={15}/>{home.bedrooms} {t(language,"beds")}</span>}<span>{home.bathrooms} {t(language,"baths")}</span><span>{home.furnished ? t(language,"furnished") : t(language,"unfurnished")}</span><span>{home.parking ? t(language,"parking") : t(language,"noParking")}</span><span>{home.water_reliability === "reliable" ? t(language,"reliableWater") : home.water_reliability === "intermittent" ? t(language,"intermittentWater") : t(language,"unknownWater")}</span></div>
      <p className="match-note">{t(language,"availableFrom")} {home.available_from} · {home.verification_status === "verified" ? t(language,"verified") : t(language,"unverified")}</p>
      <Link className="maps-link" href={`/properties/${home.id}`}>{t(language,"viewDetails")}</Link>
    </div>
  </article>;
}
