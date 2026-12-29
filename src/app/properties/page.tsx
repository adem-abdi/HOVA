import Link from "next/link";
import { getRepository } from "@/lib/repository";
import { propertyTypeSchema, type Property } from "@/lib/domain";
import { neighbourhoods } from "@/lib/domain";
import { t, translateError, type Language } from "@/lib/dictionary";
import { PropertyListing } from "@/components/property-listing";
import { PropertySearch } from "@/components/property-search";

export const dynamic = "force-dynamic";

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };
const asString = (value: string | string[] | undefined) => typeof value === "string" ? value : "";
const numberOrUndefined = (value: string) => value.trim() && Number.isFinite(Number(value)) ? Math.max(0, Number(value)) : undefined;

function avoidAdjacentPhotos(properties: Property[]) {
  return properties.map((property, index) => {
    if (index === 0 || property.images[0] !== properties[index - 1]?.images[0] || property.images.length < 2) return property;
    const alternative = property.images.find((image) => image !== properties[index - 1]?.images[0]);
    return alternative ? { ...property, images: [alternative, ...property.images.filter((image) => image !== alternative)] } : property;
  });
}

export default async function PropertiesPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const language: Language = params.lang === "so" ? "so" : "en";
  const listingType = params.type === "sale" ? "sale" : "rent";
  const rawPropertyType = asString(params.property);
  const propertyTypeResult = propertyTypeSchema.safeParse(rawPropertyType);
  const propertyType = propertyTypeResult.success ? propertyTypeResult.data : "";
  const requestedArea = asString(params.area);
  const area = (neighbourhoods as readonly string[]).includes(requestedArea) ? requestedArea : "";
  const minimum = numberOrUndefined(asString(params.min));
  const maximum = numberOrUndefined(asString(params.max));
  const bedrooms = numberOrUndefined(asString(params.beds));
  const minimumSize = numberOrUndefined(asString(params.minSize));
  const maximumSize = numberOrUndefined(asString(params.maxSize));
  const sort = params.sort === "price_desc" || params.sort === "price_asc" ? params.sort : "newest";
  const limit = params.limit === "24" ? 24 : 12;
  const filters = { type: listingType, property: propertyType, area, min: asString(params.min), max: asString(params.max), beds: asString(params.beds), minSize: asString(params.minSize), maxSize: asString(params.maxSize) };
  let homes: Property[] = [];
  let error = "";
  try {
    homes = (await getRepository().listProperties())
      .filter((property) => property.status === "available" && property.listing_type === listingType)
      .filter((property) => !propertyType || property.property_type === propertyType)
      .filter((property) => !area || property.neighbourhood === area)
      .filter((property) => minimum === undefined || property.price_usd >= minimum)
      .filter((property) => maximum === undefined || property.price_usd <= maximum)
      .filter((property) => bedrooms === undefined || property.property_type === "office" || (bedrooms >= 3 ? property.bedrooms >= 3 : property.bedrooms === bedrooms))
      .filter((property) => minimumSize === undefined || (property.size_sqm ?? 0) >= minimumSize)
      .filter((property) => maximumSize === undefined || (property.size_sqm ?? Number.POSITIVE_INFINITY) <= maximumSize);
    homes.sort((a, b) => sort === "price_asc" ? a.price_usd - b.price_usd : sort === "price_desc" ? b.price_usd - a.price_usd : b.created_at.localeCompare(a.created_at));
  } catch (cause) {
    error = translateError(cause instanceof Error ? cause.message : "Could not load listings from the database.", language);
  }

  const query = (updates: Record<string, string | undefined>) => {
    const next = new URLSearchParams();
    next.set("lang", language);
    for (const [key, value] of Object.entries(filters)) if (value) next.set(key, value);
    if (sort !== "newest") next.set("sort", sort);
    if (limit !== 12) next.set("limit", String(limit));
    for (const [key, value] of Object.entries(updates)) { if (value) next.set(key, value); else next.delete(key); }
    return `/properties?${next.toString()}`;
  };
  const somali = language === "so";
  const visible = avoidAdjacentPhotos(homes.slice(0, limit));
  const title = listingType === "sale" ? (somali ? "Hanti iib ah oo Hargeysa ku taalla" : "Properties for sale in Hargeisa") : (somali ? "Guryo kiro ah oo Hargeysa ku yaalla" : "Places to rent in Hargeisa");
  const activeCount = Number(Boolean(propertyType)) + Number(Boolean(area)) + Number(minimum !== undefined || maximum !== undefined) + Number(bedrooms !== undefined) + Number(minimumSize !== undefined || maximumSize !== undefined);

  return <main className="page-shell"><section className="listing-page">
    <div className="listing-heading"><div><span className="eyebrow">{t(language, "availableListings")}</span><h1>{title}</h1><p>{error ? `${t(language, "databasePrefix")}: ${error}` : `${homes.length} ${somali ? "liis ayaa la helay" : homes.length === 1 ? "listing found" : "listings found"}`}</p></div>
      <div className="listing-actions"><Link className="secondary-button" href={query({ type: listingType === "sale" ? "rent" : "sale", sort: undefined, limit: undefined })}>{listingType === "sale" ? (somali ? "Eeg kirada" : "Browse rentals") : (somali ? "Eeg guryaha iibka ah" : "Browse properties for sale")}</Link>
        <div className="sort-control"><span>{somali ? "Qiimaha" : "Sort by price"}</span><div className="sort-links"><Link className={sort === "price_asc" ? "active" : ""} href={query({ sort: "price_asc" })}>{somali ? "Ugu hooseeya" : "Lowest"}</Link><Link className={sort === "price_desc" ? "active" : ""} href={query({ sort: "price_desc" })}>{somali ? "Ugu sarreeya" : "Highest"}</Link><Link className={sort === "newest" ? "active" : ""} href={query({ sort: undefined })}>{somali ? "Cusub" : "Newest"}</Link></div></div>
      </div>
    </div>
    <div className="listing-filter-panel"><PropertySearch language={language} defaults={{ ...filters, minSize: filters.minSize }} /></div>
    <div className="filter-chips"><span className="filter-chip-static">{listingType === "sale" ? (somali ? "Iib" : "For sale") : (somali ? "Kiro" : "For rent")}</span>{propertyType && <Link href={query({ property: undefined })}>{t(language, propertyType)} ×</Link>}{area && <Link href={query({ area: undefined })}>{area} ×</Link>}{minimum !== undefined && <Link href={query({ min: undefined })}>{somali ? `Ugu yaraan $${minimum}` : `From $${minimum}`} ×</Link>}{maximum !== undefined && <Link href={query({ max: undefined })}>{somali ? `Ugu badnaan $${maximum}` : `Up to $${maximum}`} ×</Link>}{bedrooms !== undefined && <Link href={query({ beds: undefined })}>{bedrooms}+ {somali ? "qol" : "beds"} ×</Link>}{minimumSize !== undefined && <Link href={query({ minSize: undefined })}>{somali ? `${minimumSize} m² iyo ka badan` : `${minimumSize}+ m²`} ×</Link>}{activeCount > 0 && <Link href={`/properties?type=${listingType}&lang=${language}`}>{somali ? "Nadiifi shaandhooyinka" : "Clear filters"}</Link>}</div>
    {error ? <p className="state-card tool-error" role="alert">{error}</p> : homes.length === 0 ? <div className="state-card"><h2>{somali ? "Wax natiijo ah lama helin" : "No listings match these filters"}</h2><p>{somali ? "Isku day shaandhooyin ka yar ama miisaaniyad ballaadhan." : "Try removing a filter or widening your price range."}</p></div> : <><div className="listing-grid">{visible.map((home) => <PropertyListing key={home.id} home={home} language={language} />)}</div>{homes.length > limit && <div className="show-more"><Link className="primary-button" href={query({ limit: "24" })}>{somali ? "Tus wax badan" : "Show more listings"}</Link></div>}</>}
  </section></main>;
}
