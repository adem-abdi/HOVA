import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BedDouble, MapPin, ParkingCircle, ShieldCheck, Waves } from "lucide-react";
import { getRepository } from "@/lib/repository";
import { env } from "@/lib/env";
import { formatPropertyDate } from "@/lib/presentation";

export const dynamic = "force-dynamic";

export default async function PropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const property = await getRepository().getProperty(id);
  if (!property) notFound();
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${property.latitude},${property.longitude}`;
  const embedUrl = env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
    ? `https://www.google.com/maps/embed/v1/view?key=${encodeURIComponent(env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY)}&center=${property.latitude},${property.longitude}&zoom=14`
    : `https://www.google.com/maps?q=${property.latitude},${property.longitude}&z=14&output=embed`;
  const availability = property.status === "available" ? "Available" : property.status === "reserved" ? "Reserved" : "Rented";
  const water = property.water_reliability === "reliable" ? "Reliable water" : property.water_reliability === "intermittent" ? "Intermittent water" : "Water not confirmed";
  const availableFrom = formatPropertyDate(property.available_from, "en");
  return <main className="page-shell">
    <header className="topbar"><Link className="brand" href="/"><span className="brand-mark">H</span>HOVA</Link><Link href="/" className="back-link"><ArrowLeft size={15}/> Back to search</Link><span className="city-pill">Hargeisa · Demo listing</span></header>
    <section className="detail-page">
      <Image className="detail-image" src={property.images[0] ?? "/images/property-placeholder.svg"} width={1200} height={800} unoptimized alt="Local demo home illustration"/>
      <div className="detail-header"><div><span className="demo-badge">Demo data · fictional listing</span><h1>{property.title}</h1><p className="detail-location"><MapPin size={16}/>{property.neighbourhood} · {property.address_note}</p></div><strong className="detail-rent">${property.price_usd}<small>{property.listing_type === "rent" ? "/month" : "sale price"}</small></strong></div>
      <div className="detail-grid"><section><h2>About this home</h2><p className="detail-description">{property.description}</p><div className="detail-facts"><div>{property.property_type}</div>{property.property_type === "office" ? <div>{property.size_sqm ?? "—"} square metres</div> : <div><BedDouble/>{property.bedrooms} bedrooms</div>}<div>{property.bathrooms} bathrooms</div><div>{property.furnished ? "Furnished" : "Unfurnished"}</div><div><ParkingCircle/>{property.parking ? "Parking available" : "No parking"}</div><div><Waves/>{water}</div><div><ShieldCheck/>{property.verification_status === "verified" ? "Verified listing" : "Verification pending"}</div></div>
        <h2 className="map-title">Approximate location</h2><p className="detail-description">The marker is approximate. HOVA staff share exact directions after contact.</p><div className="map-wrap"><iframe title="Approximate property location" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={embedUrl}/></div><a className="maps-link" href={mapsUrl} target="_blank" rel="noreferrer"><MapPin size={15}/> Open in Google Maps</a>
      </section><aside className="availability-card"><h2>Availability</h2><p className={`availability-status ${property.status}`}>{availability}</p><p>Available from: <b>{availableFrom}</b></p><p>Verification: <b>{property.verification_status === "verified" ? "Verified" : "Verification pending"}</b></p><p>Listing type: <b>{property.listing_type === "rent" ? "For rent" : "For sale"}</b></p><p>Property type: <b>{property.property_type}</b></p><Link className="primary-button" href={`/?property=${property.id}`}>Ask HOVA about this home</Link><small>Viewing requests are submitted only after you approve the confirmation form.</small></aside></div>
    </section><footer><Link className="brand" href="/"><span className="brand-mark">H</span>HOVA</Link><span>Fictional demo listings · Approximate locations</span></footer>
  </main>;
}
