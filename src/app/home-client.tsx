"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, ArrowRight, Check, MapPin, MessageCircle, ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useHovaChat } from "@/components/hova-shell";
import { EngineerCard } from "@/components/engineer-card";
import { PropertySearch } from "@/components/property-search";
import { PropertyListing } from "@/components/property-listing";
import type { Language } from "@/lib/dictionary";
import type { Engineer, Property } from "@/lib/domain";

const germanyScenario = "I'm currently living in Germany and arriving in Hargeisa on 15 January 2027. I need a furnished two-bedroom house near Jigjiga Yar, $400 to $600 per month, with parking and reliable water.";
const germanyScenarioSomali = "Waxaan hadda ku noolahay Jarmalka, waxaanan Hargeysa imanayaa 15 Janaayo 2027. Waxaan u baahanahay guri laba qol jiif ah oo qalabaysan, Jigjiga Yar u dhow, $400 ilaa $600 bishii, leh baabuur dhigasho iyo biyo joogto ah.";

export default function HomeClient({ recommendations, engineers, language }: { recommendations: Property[]; engineers: Engineer[]; language: Language }) {
  const { openChat } = useHovaChat();
  const [query, setQuery] = useState("");
  const somali = language === "so";
  const localizedGermanyScenario = somali ? germanyScenarioSomali : germanyScenario;
  const submitAsk = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); if (query.trim()) openChat(query.trim()); };
  return (
    <main className="home-page">
      <section className="home-hero">
        <div className="home-hero-inner">
          <span className="hero-kicker"><MapPin size={15} />{somali ? "GURI KA RAADI HARGEYSA" : "A BETTER WAY TO FIND A PLACE IN HARGEISA"}</span>
          <h1>{somali ? <>Meeshaada ka hel Hargeysa.<br /><em>Kaliya weydii.</em></> : <>Find your place in Hargeisa.<br /><em>Just ask.</em></>}</h1>
          <p>{somali ? "Sheeg waxaad u baahan tahay, HOVA-na waxay kaa caawinaysaa inaad kala doorato guri, iib ama injineer." : "Say what you need. HOVA helps you explore rentals, homes for sale, and local engineers."}</p>
          <form className="hero-ask" onSubmit={submitAsk}>
            <MessageCircle size={20} aria-hidden="true" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} aria-label={somali ? "Weydii HOVA" : "Ask HOVA"} placeholder={somali ? "Tusaale: guri laba qol ah oo Jigjiga Yar ku yaal…" : "Try: a two-bedroom home near Jigjiga Yar…"} />
            <button type="submit" className="pill-button">{somali ? "Weydii HOVA" : "Ask HOVA"}<ArrowRight size={16} /></button>
          </form>
          <span className="hero-note"><ShieldCheck size={15} />{somali ? "Xogta liisasku waa tijaabo; goobuhu waa qiyaas." : "Fictional demo listings. Locations are approximate."}</span>
        </div>
        <a className="hero-scroll" href="#browse" aria-label={somali ? "Hoos u deg" : "Scroll to browse"}><ArrowDownRight size={20} /></a>
      </section>

      <div className="home-search-wrap page-shell" id="browse">
        <div className="home-search-card">
          <div className="search-card-heading"><div><span className="eyebrow">{somali ? "BILOW HALKAN" : "START WITH THE BASICS"}</span><h2>{somali ? "Meesha aad raadinayso" : "Find a place that fits"}</h2></div><span className="search-card-location"><MapPin size={15} />{somali ? "Hargeysa, Somaliland" : "Hargeisa, Somaliland"}</span></div>
          <PropertySearch language={language} compact />
        </div>
      </div>

      <section className="section-block page-shell paths-section">
        <div className="section-heading"><div><span className="eyebrow">{somali ? "MAXAAD RAADINAYSAA?" : "A GOOD PLACE TO START"}</span><h2>{somali ? "Saddex waddo oo HOVA kaa caawinayso" : "Three ways HOVA can help"}</h2></div><p>{somali ? "Dooro waddada kugu habboon, ama su'aal si toos ah u weydii." : "Choose a path, or ask HOVA in your own words."}</p></div>
        <div className="path-grid">
          <Link className="path-card" href={`/properties?type=rent&lang=${language}`}><Image src="/images/properties/property-03.webp" width={720} height={520} unoptimized alt={somali ? "Guri la kiraynayo" : "Home available to rent"} /><span className="path-card-shade" /><span className="path-card-copy"><span>{somali ? "KIREYSO" : "FIND A RENTAL"}</span><strong>{somali ? "Meel aad ku soo dhaweyso" : "A place to call home"}</strong><span className="path-card-link">{somali ? "Eeg guryaha" : "Explore rentals"}<ArrowRight size={16} /></span></span></Link>
          <Link className="path-card" href={`/properties?type=sale&lang=${language}`}><Image src="/images/properties/property-20.webp" width={720} height={520} unoptimized alt={somali ? "Guri iib ah" : "Property for sale"} /><span className="path-card-shade" /><span className="path-card-copy"><span>{somali ? "IIBSO" : "BUY A PROPERTY"}</span><strong>{somali ? "Hel hantida kugu habboon" : "Find your next investment"}</strong><span className="path-card-link">{somali ? "Eeg iibka" : "Explore properties"}<ArrowRight size={16} /></span></span></Link>
          <Link className="path-card" href={`/engineers?lang=${language}`}><Image src="/images/engineers/engineer-07.webp" width={720} height={520} unoptimized alt={somali ? "Injineer tijaabo ah" : "Demo engineer profile"} /><span className="path-card-shade" /><span className="path-card-copy"><span>{somali ? "XIRFAD DEGAAN" : "LOCAL EXPERTISE"}</span><strong>{somali ? "Raadi injineer" : "Find an engineer"}</strong><span className="path-card-link">{somali ? "Eeg xirfadlayaasha" : "Meet the engineers"}<ArrowRight size={16} /></span></span></Link>
        </div>
      </section>

      <section className="section-block page-shell recommended-section">
        <div className="section-heading"><div><span className="eyebrow">{somali ? "XULASHADA HOVA" : "A FEW PLACES TO EXPLORE"}</span><h2>{somali ? "Guryo adiga kuu diyaar ah" : "Recommended for you"}</h2></div><Link className="text-link" href={`/properties?type=rent&lang=${language}`}>{somali ? "Eeg dhammaan" : "View all listings"}<ArrowRight size={16} /></Link></div>
        {recommendations.length ? <div className="listing-grid">{recommendations.slice(0, 6).map((home) => <PropertyListing key={home.id} home={home} language={language} />)}</div> : <div className="state-card"><h3>{somali ? "Hadda wax liis ah lama heli karo" : "Listings are temporarily unavailable"}</h3><p>{somali ? "Fadlan mar dambe isku day." : "Please try again shortly."}</p></div>}
      </section>

      <section className="how-section page-shell">
        <div className="how-intro"><span className="eyebrow">{somali ? "CAD, DEGGAN, ADIGA AYAANA XUKUMA" : "A CLEARER WAY TO DECIDE"}</span><h2>{somali ? "Raadi si fudud. Go'aanka adigaa leh." : "Find your place with clarity."}</h2><p>{somali ? "Laga bilaabo su'aasha koowaad ilaa codsiga booqashada, HOVA waxay ku tusaysaa xogta aad u baahan tahay." : "From your first question to a viewing request, HOVA puts the useful details in reach."}</p></div>
        <div className="steps"><article><span className="step-number">01</span><div><h3>{somali ? "Sharax" : "Describe"}</h3><p>{somali ? "Sheeg miisaaniyaddaada, xaafadda iyo waxa aan laga tanaasuli karin." : "Share your budget, neighbourhood, timing, and must-haves."}</p></div></article><article><span className="step-number">02</span><div><h3>{somali ? "Isbarbar dhig" : "Compare"}</h3><p>{somali ? "Qiimaha, adeegyada iyo goobaha isku dhinac u eeg." : "Compare price, facilities, and approximate locations side by side."}</p></div></article><article><span className="step-number">03</span><div><h3>{somali ? "Xaqiiji" : "Confirm"}</h3><p>{somali ? "Codsiga booqashada lama diro ilaa aad adigu xaqiijiso." : "A viewing request is only sent after you confirm it yourself."}</p></div></article></div>
        <aside className="scenario-card"><span className="scenario-icon"><Check size={17} /></span><div><span className="eyebrow">{somali ? "TUSAALAHA HOVA" : "A REAL HOVA DEMO SCENARIO"}</span><h3>{somali ? "Safarkaaga Jarmalka ilaa Hargeysa" : "Planning your move from Germany"}</h3><p>“{localizedGermanyScenario}”</p><button type="button" className="scenario-action" onClick={() => openChat(localizedGermanyScenario)}>{somali ? "Tijaabi raadintan" : "Try this search"}<ArrowRight size={16} /></button></div></aside>
      </section>

      <section className="section-block page-shell engineers-feature">
        <div className="section-heading"><div><span className="eyebrow">{somali ? "XIRFADLEYAAL DEGAAN" : "LOCAL PROFESSIONALS"}</span><h2>{somali ? "La kulan injineerrada" : "Meet Hargeisa’s engineers"}</h2><p>{somali ? "Profiles iyo qiimayntu waa xog tijaabo ah." : "Fictional demo profiles and ratings, clearly labelled."}</p></div><Link className="text-link" href={`/engineers?lang=${language}`}>{somali ? "Eeg dhammaan" : "Browse all engineers"}<ArrowRight size={16} /></Link></div>
        {engineers.length ? <div className="engineer-grid">{engineers.slice(0, 3).map((engineer) => <EngineerCard key={engineer.id} engineer={engineer} language={language} />)}</div> : <div className="state-card"><p>{somali ? "Xogta injineerradu hadda lama heli karo." : "Engineer profiles are temporarily unavailable."}</p></div>}
      </section>

      <section className="closing-band page-shell"><div><span className="eyebrow">{somali ? "HOVA WAA KU DIYAAR" : "YOUR NEXT STEP STARTS HERE"}</span><h2>{somali ? "Weydii HOVA waxa aad u baahan tahay." : "Tell HOVA what you’re looking for."}</h2><p>{somali ? "Sida aad rabto u weydii—Somali ama English." : "Ask in English or Somali, in your own words."}</p></div><button className="pill-button pill-button-light" type="button" onClick={() => openChat(somali ? "Waxaan rabaa guri kiro ah oo Hargeysa ku yaal" : "I’m looking for a place to rent in Hargeisa")}>{somali ? "Weydii HOVA" : "Ask HOVA"}<ArrowRight size={17} /></button></section>
    </main>
  );
}
