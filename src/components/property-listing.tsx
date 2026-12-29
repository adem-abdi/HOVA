import Image from "next/image";
import Link from "next/link";
import { Bath, BedDouble, MapPin, Ruler, ShieldCheck } from "lucide-react";
import type { Property } from "@/lib/domain";
import { t, type Language } from "@/lib/dictionary";
import { formatFutureAvailability } from "@/lib/presentation";

export function PropertyListing({ home, language }: { home: Property; language: Language }) {
  const futureDate = formatFutureAvailability(home.available_from, language);
  const facilities = [home.furnished ? t(language, "furnished") : "", home.parking ? t(language, "parking") : "", home.water_reliability === "reliable" ? t(language, "reliableWater") : ""].filter(Boolean).slice(0, 3);
  const title = home.title.replace(/^Fictional office workspace \d+$/i, language === "so" ? "Xafiis diyaar ah" : "Ready office");
  const typeName = t(language, home.property_type);
  const money = new Intl.NumberFormat(language === "so" ? "so-SO" : "en-US", { maximumFractionDigits: 0 }).format(home.price_usd);
  const availability = home.status !== "available" ? (home.status === "reserved" ? t(language, "reserved") : t(language, "rented")) : futureDate ? `${t(language, "availableFrom")} ${futureDate}` : (language === "so" ? "Hadda waa la heli karaa" : "Available now");
  return <Link className="property-grid-card" href={`/properties/${encodeURIComponent(home.id)}?lang=${language}`}>
    <div className="property-grid-image"><Image src={home.images[0] ?? "/images/property-placeholder.svg"} width={900} height={620} unoptimized alt={`${title} · ${home.neighbourhood}`} />
      <span className="listing-type-badge">{home.listing_type === "rent" ? (language === "so" ? "Kiro" : "For rent") : (language === "so" ? "Iib" : "For sale")}</span>
      {home.is_demo && <span className="demo-badge">{t(language, "demo")}</span>}
      {home.verification_status === "verified" && <span className="verified-badge"><ShieldCheck size={14} />{t(language, "verified")}</span>}
    </div>
    <div className="property-grid-content">
      <strong className="grid-price">${money}<small>{home.listing_type === "rent" ? t(language, "monthly") : t(language, "salePrice")}</small></strong>
      <div className="property-card-title"><h2>{title}</h2><span className="property-type-label">{typeName}</span></div>
      <p className="location"><MapPin size={15} />{home.neighbourhood}</p>
      <div className="grid-facts">{home.property_type === "office" ? <span><Ruler size={16} />{home.size_sqm ?? "—"} {t(language, "squareMetres")}</span> : <span><BedDouble size={16} />{home.bedrooms} {t(language, "beds")}</span>}<span><Bath size={16} />{home.bathrooms} {t(language, "baths")}</span></div>
      {facilities.length > 0 && <div className="facility-tags">{facilities.map((facility) => <span key={facility}>{facility}</span>)}</div>}
      <p className={`availability-line${home.status !== "available" ? " availability-muted" : ""}`}>{availability}</p>
    </div>
  </Link>;
}
