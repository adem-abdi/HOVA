import { Search } from "lucide-react";
import type { Language } from "@/lib/dictionary";
import { neighbourhoods } from "@/lib/domain";

type Props = {
  language: Language;
  defaults?: { type?: string; property?: string; area?: string; min?: string; max?: string; beds?: string; minSize?: string; maxSize?: string };
  compact?: boolean;
};

export function PropertySearch({ language, defaults = {}, compact = false }: Props) {
  const somali = language === "so";
  return <form className={`property-search${compact ? " property-search-compact" : ""}`} action="/properties" method="get">
    <input type="hidden" name="lang" value={language} />
    <label><span>{somali ? "Nooca heshiiska" : "Listing"}</span><select name="type" defaultValue={defaults.type || "rent"}><option value="rent">{somali ? "Kiro" : "Rent"}</option><option value="sale">{somali ? "Iib" : "Buy"}</option></select></label>
    <label><span>{somali ? "Nooca hantida" : "Property type"}</span><select name="property" defaultValue={defaults.property || ""}><option value="">{somali ? "Nooc kasta" : "Any type"}</option><option value="house">{somali ? "Guri" : "House"}</option><option value="apartment">{somali ? "Dabaq" : "Apartment"}</option><option value="office">{somali ? "Xafiis" : "Office"}</option></select></label>
    <label><span>{somali ? "Xaafadda" : "Neighbourhood"}</span><select name="area" defaultValue={defaults.area || ""}><option value="">{somali ? "Meel kasta" : "Any area"}</option>{neighbourhoods.map((area) => <option key={area} value={area}>{area}</option>)}</select></label>
    {!compact && <label><span>{somali ? "Qiimaha ugu yar ($)" : "Min price ($)"}</span><input type="number" name="min" min="0" step="100" inputMode="numeric" placeholder={somali ? "Mid kasta" : "Any"} defaultValue={defaults.min || ""} /></label>}
    <label><span>{somali ? "Qiimaha ugu badan ($)" : "Max price ($)"}</span><input type="number" name="max" min="0" step="100" inputMode="numeric" placeholder={somali ? "Tusaale 600" : "e.g. 600"} defaultValue={defaults.max || ""} /></label>
    <label><span>{somali ? "Qolal jiif" : "Bedrooms"}</span><select name="beds" defaultValue={defaults.beds || ""}><option value="">{somali ? "Mid kasta" : "Any"}</option><option value="1">1</option><option value="2">2</option><option value="3">3+</option></select></label>
    {!compact && <label><span>{somali ? "Cabbirka ugu yar (m²)" : "Min office size (m²)"}</span><input type="number" name="minSize" min="0" step="10" inputMode="numeric" placeholder={somali ? "Mid kasta" : "Any"} defaultValue={defaults.minSize || ""} /></label>}
    <button className="search-button" type="submit"><Search size={17} />{somali ? "Raadi" : "Search"}</button>
  </form>;
}
