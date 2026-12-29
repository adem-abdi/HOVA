import Image from "next/image";
import { notFound } from "next/navigation";
import { BedDouble, MapPin, ParkingCircle, ShieldCheck, Waves } from "lucide-react";
import { AskHovaButton } from "@/components/ask-hova-button";
import { ViewingRequestForm } from "@/components/viewing-request-form";
import { env } from "@/lib/env";
import { getRepository } from "@/lib/repository";
import { formatPropertyDate } from "@/lib/presentation";
import { t, type Language } from "@/lib/dictionary";

export const dynamic = "force-dynamic";

type PropertyPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ lang?: string | string[] }>;
};

export default async function PropertyPage({ params, searchParams }: PropertyPageProps) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const language: Language = query.lang === "so" ? "so" : "en";
  const somali = language === "so";
  const property = await getRepository().getProperty(id);
  if (!property) notFound();

  const gallery = [...new Set(property.images.filter(Boolean))].slice(0, 3);
  if (gallery.length === 0) gallery.push("/images/property-placeholder.svg");
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${property.latitude},${property.longitude}`;
  const embedUrl = env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
    ? `https://www.google.com/maps/embed/v1/view?key=${encodeURIComponent(env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY)}&center=${property.latitude},${property.longitude}&zoom=14`
    : `https://www.google.com/maps?q=${property.latitude},${property.longitude}&z=14&output=embed`;
  const status = property.status === "available" ? t(language, "available") : property.status === "reserved" ? t(language, "reserved") : t(language, "rented");
  const water = property.water_reliability === "reliable" ? t(language, "reliableWater") : property.water_reliability === "intermittent" ? t(language, "intermittentWater") : t(language, "unknownWater");
  const availableFrom = formatPropertyDate(property.available_from, language);
  const price = new Intl.NumberFormat(somali ? "so-SO" : "en-US", { maximumFractionDigits: 0 }).format(property.price_usd);
  const propertyType = t(language, property.property_type);
  const prompt = somali
    ? `Wax iiga sheeg ${property.title} ee xaafadda ${property.neighbourhood}.`
    : `Tell me about ${property.title} in ${property.neighbourhood}.`;

  return <main className="page-shell">
    <section className="detail-page">
      <div className={`detail-gallery${gallery.length === 1 ? " single" : ""}`} aria-label={somali ? "Sawirrada hantida" : "Property photo gallery"}>
        <div className="detail-gallery-main"><Image src={gallery[0]!} width={1200} height={820} unoptimized alt={`${propertyType} in ${property.neighbourhood} · 1`} /></div>
        {gallery.length > 1 && <div className="detail-gallery-side">{gallery.slice(1, 3).map((image, index) => <Image key={image} src={image} width={720} height={480} unoptimized alt={`${propertyType} in ${property.neighbourhood} · ${index + 2}`} />)}</div>}
        <span className="detail-demo-tag">{somali ? "Xog tijaabo ah · goob qiyaas ah" : "Fictional demo · approximate area"}</span>
      </div>

      <div className="detail-header"><div><span className="demo-badge">{somali ? "Liis tijaabo ah" : "Fictional demo listing"}</span><h1>{property.title}</h1><p className="detail-location"><MapPin size={16} />{property.neighbourhood} · {property.address_note}</p></div><strong className="detail-price">${price}<small>{property.listing_type === "rent" ? (somali ? "/bil" : "/month") : t(language, "salePrice")}</small></strong></div>

      <div className="detail-grid">
        <section className="detail-main-column">
          <h2>{somali ? "Ku saabsan hantidan" : "About this place"}</h2>
          <p className="detail-description">{property.description}</p>
          <div className="detail-facts">
            <div><span>{somali ? "Nooca hantida" : "Property type"}</span><b>{propertyType}</b></div>
            {property.property_type === "office" ? <div><span>{somali ? "Cabbirka" : "Size"}</span><b>{property.size_sqm ?? "—"} {t(language, "squareMetres")}</b></div> : <div><BedDouble /><span>{property.bedrooms} {somali ? "qol jiif" : "bedrooms"}</span></div>}
            <div><span>{somali ? "Musqulaha" : "Bathrooms"}</span><b>{property.bathrooms}</b></div>
            <div><span>{somali ? "Alaabta" : "Furnishing"}</span><b>{property.furnished ? t(language, "furnished") : t(language, "unfurnished")}</b></div>
            <div><ParkingCircle /><span>{property.parking ? t(language, "parking") : t(language, "noParking")}</span></div>
            <div><Waves /><span>{water}</span></div>
            <div><ShieldCheck /><span>{property.verification_status === "verified" ? t(language, "verified") : t(language, "unverified")}</span></div>
          </div>
          <h2 className="map-title">{somali ? "Goobta qiyaasta ah" : "Approximate location"}</h2>
          <p className="detail-description">{somali ? "Calaamaddu waa qiyaas. Shaqaalaha HOVA waxay kula wadaagayaan tilmaamaha saxda ah marka aad la xiriirto." : "The marker is approximate. HOVA staff share exact directions after contact."}</p>
          <div className="map-wrap"><iframe title={somali ? "Khariidadda goobta hantida" : "Approximate property location map"} loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={embedUrl} /></div>
          <a className="maps-link" href={mapsUrl} target="_blank" rel="noreferrer"><MapPin size={15} />{somali ? "Ka fur Google Maps" : "Open in Google Maps"}</a>
        </section>
        <aside className="availability-card">
          <h2>{somali ? "Helitaanka" : "Availability"}</h2>
          <p className={`availability-status ${property.status}`}>{status}</p>
          {availableFrom && <p>{somali ? "La heli karo laga bilaabo:" : "Available from:"} <b>{availableFrom}</b></p>}
          <p>{somali ? "Xaqiijin:" : "Verification:"} <b>{property.verification_status === "verified" ? t(language, "verified") : t(language, "unverified")}</b></p>
          <p>{somali ? "Liiska:" : "Listing:"} <b>{property.listing_type === "rent" ? t(language, "rent") : t(language, "sale")}</b></p>
          <p>{somali ? "Nooca:" : "Type:"} <b>{propertyType}</b></p>
          <ViewingRequestForm propertyId={property.id} propertyTitle={property.title} listingType={property.listing_type} availableFrom={property.available_from} available={property.status === "available"} language={language} />
          <AskHovaButton prompt={prompt}>{somali ? "Weydii HOVA hantidan" : "Ask HOVA about this place"}</AskHovaButton>
          <small>{somali ? "Codsigu lama diro ilaa aad dib u eegto oo aad xaqiijiso." : "Your request is only sent after you review and confirm it."}</small>
        </aside>
      </div>
    </section>
  </main>;
}
