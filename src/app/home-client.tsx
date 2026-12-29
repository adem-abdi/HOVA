"use client";

import Link from "next/link";
import { useState } from "react";
import { useHovaChat } from "@/components/hova-shell";
import { PropertyListing } from "@/components/property-listing";
import { t, type Language } from "@/lib/dictionary";
import type { Property } from "@/lib/domain";

export default function HomeClient({ recommendations }: { recommendations: Property[] }) {
  const { openChat } = useHovaChat(); const [query, setQuery] = useState(""); const language: Language = "en";
  const ask = (event: React.FormEvent) => { event.preventDefault(); openChat(query.trim()); };
  return <main className="reference-page"><section className="reference-hero"><h1>Your next place in Hargeisa starts with one sentence.</h1><p>Rent, buy, or find an engineer. Tell HOVA what you need.</p><form className="reference-ask" onSubmit={ask}><input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Ask HOVA" placeholder="A 2-bedroom near Jigjiga Yar under $600"/><button className="reference-go" type="submit">Ask HOVA</button></form></section><section className="reference-grid entry-grid"><button className="reference-tile" onClick={() => openChat(t(language, "rentPrompt"))}><b>⌂ {t(language, "rentCta")}</b><span>Houses, apartments and offices</span></button><button className="reference-tile" onClick={() => openChat(t(language, "buyPrompt"))}><b>⌕ {t(language, "buyCta")}</b><span>Compare homes and offices for sale</span></button><button className="reference-tile" onClick={() => openChat("Who is the best engineer?")}><b>⌁ {t(language, "engineerCta")}</b><span>Ratings and past projects</span></button></section><section className="recommended-section"><div className="recommended-heading"><div><span className="eyebrow">HOVA selection</span><h2>Recommended for you</h2></div><Link href="/properties">View all</Link></div><div className="listing-grid">{recommendations.map((home) => <PropertyListing key={home.id} home={home} language={language}/>)}</div></section></main>;
}
