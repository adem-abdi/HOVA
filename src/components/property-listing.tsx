import Image from "next/image";
import Link from "next/link";
import { BedDouble, Bath, MapPin, Ruler, ShieldCheck } from "lucide-react";
import type { Property } from "@/lib/domain";
import { t, type Language } from "@/lib/dictionary";
import { formatPropertyDate } from "@/lib/presentation";

export function PropertyListing({ home, language }: { home: Property; language: Language }) {
  const readableDate = formatPropertyDate(home.available_from, language);
  const facilities = [home.furnished ? t(language, "furnished") : "", home.parking ? t(language, "parking") : "", home.water_reliability === "reliable" ? t(language, "reliableWater") : ""].filter(Boolean).slice(0, 2);
  return <Link className="property-grid-card" href={`/properties/${home.id}`}><div className="property-grid-image"><Image src={home.images[0] ?? "/images/property-placeholder.svg"} width={900} height={600} unoptimized alt={t(language, "propertyImageAlt")}/>{home.is_demo && <span className="demo-badge">{t(language, "demo")}</span>}{home.verification_status === "verified" && <span className="verified-badge"><ShieldCheck size={14}/>{t(language, "verified")}</span>}</div><div className="property-grid-content"><strong className="grid-price">${home.price_usd}<small>{home.listing_type === "rent" ? t(language, "monthly") : t(language, "salePrice")}</small></strong><h2>{home.title.replace(/^Fictional office workspace \d+$/i, language === "so" ? "Xafiis diyaar ah" : "Ready office")}</h2><p className="location"><MapPin size={15}/>{home.neighbourhood}</p><div className="grid-facts">{home.property_type === "office" ? <span><Ruler size={15}/>{home.size_sqm ?? "—"} {t(language, "squareMetres")}</span> : <span><BedDouble size={15}/>{home.bedrooms} {t(language, "beds")}</span>}<span><Bath size={15}/>{home.bathrooms} {t(language, "baths")}</span></div><div className="facility-tags">{facilities.map((facility) => <span key={facility}>{facility}</span>)}</div><p className="availability-line">{readableDate && new Date(`${home.available_from}T00:00:00+03:00`) <= new Date() ? (language === "so" ? "Hadda waa la heli karaa" : "Available now") : `${language === "so" ? "Laga bilaabo" : "From"} ${readableDate}`}</p></div></Link>;
}
