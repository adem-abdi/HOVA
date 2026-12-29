"use client";

import { Fragment, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useChat } from "@ai-sdk/react";
import { ArrowRight, BedDouble, Check, ClipboardList, MapPin, MessageCircle, Search, ShieldCheck, SlidersHorizontal, Sparkles, Waves } from "lucide-react";
import type { Engineer, Property } from "@/lib/domain";
import { detectLanguage, t, translateCriterion, translateError, type Language } from "@/lib/dictionary";
import { isCompareFirstTwoRequest } from "@/lib/search-intent";
import { formatFutureAvailability } from "@/lib/presentation";

type Ranked = { property: Property; matched: string[]; unmet: string[]; isExactMatch: boolean; relaxedCriteria: string[]; score: number; priceTie: boolean; sortBy: "match" | "price_asc" | "price_desc" };
type Payload = { ok?: boolean; data?: unknown; error?: string };
type CompareRow = {id:string;title:string;listingType:"rent"|"sale";propertyType:"house"|"apartment"|"office";price:number;location:string;bedrooms:number;bathrooms:number;sizeSqm?:number;furnished:boolean;parking:boolean;water:string;availability:string;verification:string;description:string};
const examples = ["example1", "example2", "example3"];

function readToolOutput(part: unknown): { name: string; payload: Payload } | null {
  if (!part || typeof part !== "object") return null;
  const p = part as { type?: string; output?: unknown };
  if (!p.type?.startsWith("tool-") || p.output === undefined) return null;
  return { name: p.type.slice(5), payload: p.output as Payload };
}
function previousSearchIds(messages: UIMessage[]): string[] {
  for (const message of [...messages].reverse()) {
    if (message.role !== "assistant") continue;
    for (const part of [...message.parts].reverse()) {
      const result = readToolOutput(part);
      if (result?.name === "search_properties" && result.payload.ok && Array.isArray(result.payload.data)) {
        return (result.payload.data as Ranked[]).slice(0, 2).map((row) => row.property.id);
      }
    }
  }
  return [];
}
function formatAssistantText(text: string): ReactNode {
  return text.split(/(\*\*[^*]+\*\*)/g).map((chunk, index) => chunk.startsWith("**") && chunk.endsWith("**") ? <strong key={index}>{chunk.slice(2, -2)}</strong> : <Fragment key={index}>{chunk}</Fragment>);
}

function PropertyCard({ item, selected, onToggle, language }: { item: Ranked; selected: boolean; onToggle: () => void; language: Language }) {
  const p = item.property;
  const water = p.water_reliability === "reliable" ? t(language,"reliableWater") : p.water_reliability === "intermittent" ? t(language,"intermittentWater") : t(language,"unknownWater");
  const futureAvailability = formatFutureAvailability(p.available_from, language);
  return <article className="property-card">
    <Link className="card-image" href={`/properties/${p.id}`}><Image src={p.images[0] ?? "/images/property-placeholder.svg"} width={1200} height={800} unoptimized alt={t(language,"homeImageAlt")}/><span className="demo-badge">{t(language,"demo")}</span></Link>
    <div className="card-content"><div className="card-title-row"><div><h3>{p.title}</h3><p className="location"><MapPin size={14}/>{p.neighbourhood} · {t(language,"approximate")}</p></div><strong className="rent">${p.price_usd}<small>{p.listing_type === "rent" ? t(language,"monthly") : t(language,"salePrice")}</small></strong></div>
      <div className="facts"><span>{t(language,p.property_type)}</span>{p.property_type === "office" ? <span>{p.size_sqm ?? "—"} {t(language,"squareMetres")}</span> : <span><BedDouble size={15}/>{p.bedrooms} {t(language,"beds")}</span>}<span>{p.bathrooms} {t(language,"baths")}</span><span>{p.furnished ? t(language,"furnished") : t(language,"unfurnished")}</span><span>{p.parking ? t(language,"parking") : t(language,"noParking")}</span><span><Waves size={15}/>{water}</span></div>
      {futureAvailability && <p className="criteria">{t(language,"availableFrom")} {futureAvailability}</p>}
      <p className="match-note">{item.isExactMatch ? t(language,"match") : t(language,"alternative")}</p>
      {!!item.matched.length && <p className="criteria">{t(language,"matches")}: {item.matched.map((x)=>translateCriterion(x,language)).join(" · ")}</p>}
      {!!item.unmet.length && <p className="criteria muted">{t(language,"doesntMatch")}: {item.unmet.map((x)=>translateCriterion(x,language)).join(" · ")}</p>}
      {!!item.relaxedCriteria.length && <p className="criteria relaxed">{t(language,"relaxed")}: {item.relaxedCriteria.map((x)=>translateCriterion(x,language)).join(" · ")}</p>}
      <div className="card-footer">{p.verification_status === "verified" ? <span className="verify"><ShieldCheck size={14}/>{t(language,"verified")}</span> : <span /> }<label className="compare-check"><input type="checkbox" checked={selected} onChange={onToggle}/> {t(language,"compare")}</label></div>
    </div>
  </article>;
}

function ComparisonTable({rows,language}:{rows:CompareRow[];language:Language}) {
  const value=(x:string)=>x==="available"?t(language,"available"):x==="reserved"?t(language,"reserved"):x==="rented"?t(language,"rented"):x==="verified"?t(language,"verified"):x==="unverified"?t(language,"unverified"):x==="reliable"?t(language,"reliableWater"):x==="intermittent"?t(language,"intermittentWater"):x==="unknown"?t(language,"unknownWater"):x;
  const grid:Array<[string,...string[]]>=[[t(language,"listingType"),...rows.map(r=>t(language,r.listingType))],[t(language,"propertyType"),...rows.map(r=>t(language,r.propertyType))],[t(language,"price"),...rows.map(r=>`${r.price}${r.listingType === "rent" ? t(language,"monthly") : ""}`)],[t(language,"location"),...rows.map(r=>r.location)],[t(language,"rooms"),...rows.map(r=>r.propertyType === "office" ? `${r.sizeSqm ?? "—"} ${t(language,"squareMetres")}` : `${r.bedrooms} ${t(language,"beds")} · ${r.bathrooms} ${t(language,"baths")}`)],[t(language,"furnished"),...rows.map(r=>r.furnished?t(language,"yes"):t(language,"no"))],[t(language,"parking"),...rows.map(r=>r.parking?t(language,"yes"):t(language,"no"))],[t(language,"water"),...rows.map(r=>value(r.water))],[t(language,"availability"),...rows.map(r=>value(r.availability))],[t(language,"verification"),...rows.map(r=>value(r.verification))],[t(language,"description"),...rows.map(r=>r.description)]];
  return <div className="comparison"><h4>{t(language,"compareTitle")}</h4><div className="comparison-scroll"><table><thead><tr><th>{t(language,"homeLabel")}</th>{rows.map(r=><th key={r.id}><Link href={`/properties/${r.id}`}>{r.title}</Link></th>)}</tr></thead><tbody>{grid.map((row,i)=><tr key={i}>{row.map((cell,j)=>j===0?<th key={j}>{cell}</th>:<td key={j}>{cell}</td>)}</tr>)}</tbody></table></div></div>;
}

function ViewingCard({ draft, onDone, language }: { draft: { propertyId: string; title: string; neighbourhood: string; preferredDate: string; preferredTime: string }; onDone: () => void; language: Language }) {
  const [name, setName] = useState(""); const [phone, setPhone] = useState(""); const [busy, setBusy] = useState(false); const [message, setMessage] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMessage("");
    try {
      const keyName = `hova-viewing-${draft.propertyId}-${draft.preferredDate}`;
      let key = sessionStorage.getItem(keyName); if (!key) { key = crypto.randomUUID(); sessionStorage.setItem(keyName, key); }
      const res = await fetch("/api/viewing-requests", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ propertyId: draft.propertyId, customerName: name, phone, preferredDate: draft.preferredDate, preferredTime: draft.preferredTime, idempotencyKey: key }) });
      const data = await res.json() as { reference?: string; error?: string };
      if (!res.ok) throw new Error(data.error ?? t(language,"requestFailed"));
      setMessage(t(language,"pendingRequest",{reference:data.reference??""})); onDone();
    } catch (error) { setMessage(translateError(error instanceof Error ? error.message : t(language,"couldNotSubmit"),language)); } finally { setBusy(false); }
  }
  return <div className="confirm-card"><div className="confirm-heading"><ClipboardList size={18}/><strong>{t(language,"requestViewing")}</strong><span className="approval-tag">{t(language,"approvalNeeded")}</span></div><p><b>{draft.title}</b> · {draft.neighbourhood}<br/>{t(language,"preferredDate")}: {draft.preferredDate}{draft.preferredTime ? ` · ${draft.preferredTime}` : ""}</p><form onSubmit={submit} className="confirm-form"><input required minLength={2} maxLength={100} autoComplete="name" placeholder={t(language,"yourName")} value={name} onChange={(e)=>setName(e.target.value)}/><input required minLength={7} maxLength={30} autoComplete="tel" placeholder={t(language,"phoneNumber")} value={phone} onChange={(e)=>setPhone(e.target.value)}/><p className="privacy-note">{t(language,"contactPrivacy")}</p><button className="primary-button" disabled={busy}>{busy ? t(language,"sending") : t(language,"confirmRequest")}</button></form>{message && <p className="request-message" role="status">{message}</p>}</div>;
}

function EngineerCard({ engineer, language }: { engineer: Engineer; language: Language }) {
  const specialty = engineer.specialty === "water_plumbing" ? (language === "so" ? "Biyo iyo tuubooyin" : "Water & plumbing") : `${engineer.specialty[0]!.toLocaleUpperCase()}${engineer.specialty.slice(1)} ${language === "so" ? "injineer" : "engineer"}`;
  return <Link className="engineer-chat-card" href={`/engineers/${engineer.id}`}><div className="engineer-chat-photo">{engineer.photo ? <Image src={engineer.photo} width={84} height={84} unoptimized alt={`${engineer.name} profile`} /> : <span>{engineer.name.split(" ").map((part) => part[0]).join("").slice(0, 2)}</span>}</div><div className="engineer-chat-body"><div className="card-title-row"><h3>{engineer.name}</h3>{engineer.verified && <span className="verify"><ShieldCheck size={14}/>{t(language,"verified")}</span>}</div><p className="specialty">{specialty} · {engineer.neighbourhood}</p><p className="stars">★ {engineer.rating.toFixed(1)} <span>({engineer.review_count} {language === "so" ? "dib-u-eegis" : "reviews"})</span></p><p>{engineer.years_experience} {language === "so" ? "sano oo khibrad ah" : "years experience"}</p><span className="demo-badge">{t(language,"demo")}</span></div></Link>;
}

function ToolResults({ part, selected, toggle, onDone, language }: { part: { name: string; payload: Payload }; selected: string[]; toggle: (id: string) => void; onDone: () => void; language: Language }) {
  const {name,payload}=part;
  if (!payload.ok || !payload.data) return payload.error ? <p className="tool-error">{translateError(payload.error,language)}</p> : null;
  if (name === "search_properties" && Array.isArray(payload.data)) {
    const results = payload.data as Ranked[];
    return <div className="tool-results">{results.length ? <><p className="result-label">{results.some((r)=>!r.isExactMatch) ? t(language,"closestAlternatives") : `${results.length} ${t(language,"availableHomes")}`}</p>{results.some(r=>r.priceTie)&&<p className="match-note">{results[0]?.sortBy==="price_asc"?t(language,"tieCheapest"):t(language,"tieExpensive")}</p>}{results.map((r)=><PropertyCard key={r.property.id} item={r} selected={selected.includes(r.property.id)} onToggle={()=>toggle(r.property.id)} language={language}/>)}</> : <p>{t(language,"noMatches")}</p>}</div>;
  }
  if (name === "prepare_viewing_request") {
    const d = payload.data as {propertyId:string;title:string;neighbourhood:string;preferredDate:string;preferredTime:string;opensConfirmationForm?:boolean};
    return d.opensConfirmationForm ? <ViewingCard draft={d} onDone={onDone} language={language}/> : null;
  }
  if (name === "compare_properties" && Array.isArray(payload.data)) return <ComparisonTable rows={payload.data as CompareRow[]} language={language}/>;
  if ((name === "search_engineers" || name === "compare_engineers") && Array.isArray(payload.data)) return <div className="tool-results engineer-results">{(payload.data as Engineer[]).map((engineer) => <EngineerCard key={engineer.id} engineer={engineer} language={language}/>)}</div>;
  if (name === "get_engineer_details" && !Array.isArray(payload.data)) return <div className="tool-results engineer-results"><EngineerCard engineer={payload.data as Engineer} language={language}/></div>;
  return null;
}
function MessageContent({ message, selected, toggle, onDone, language }: { message: UIMessage; selected: string[]; toggle: (id: string) => void; onDone: () => void; language: Language }) {
  return <>{message.parts.map((part,index)=>{
    if (part.type === "text") return <p key={index} className="message-text">{formatAssistantText(part.text)}</p>;
    const result=readToolOutput(part);
    return result ? <ToolResults key={index} part={result} selected={selected} toggle={toggle} onDone={onDone} language={language}/> : null;
  })}</>;
}

export default function Home() {
  const [input,setInput]=useState(""); const [selected,setSelected]=useState<string[]>([]); const [manual,setManual]=useState<Ranked[]|null>(null); const [manualError,setManualError]=useState(""); const [language,setLanguage]=useState<Language>("en");
  const [directCompare,setDirectCompare]=useState<{text:string;language:Language;rows:CompareRow[]|null;error:string}|null>(null);
  const [filters,setFilters]=useState({neighbourhood:"Jigjiga Yar",listingType:"rent",propertyType:"house",minPrice:"400",maxPrice:"600",minSizeSqm:"",maxSizeSqm:"",bedrooms:"2",furnished:true,parking:true,reliableWater:true}); const [showFilters,setShowFilters]=useState(false);
  const {messages,sendMessage,status,error}=useChat({transport:new DefaultChatTransport({api:"/api/chat"})});
  function toggle(id:string){setSelected((old)=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);}
  async function submit(text=input){
    if(!text.trim()||status==="streaming"||status==="submitted")return;
    const lang=detectLanguage(text); setLanguage(lang); setDirectCompare(null);
    if(isCompareFirstTwoRequest(text)){
      const ids=previousSearchIds(messages);
      if(ids.length<2){setDirectCompare({text,language:lang,rows:null,error:t(lang,"compareNeedResults")});setInput("");return;}
      try{const res=await fetch("/api/compare",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({propertyIds:ids})});const data=await res.json() as {ok?:boolean;data?:CompareRow[];error?:string};if(!res.ok||!data.data)throw new Error(data.error??t(lang,"compareFailed"));setDirectCompare({text,language:lang,rows:data.data,error:""});}
      catch(e){setDirectCompare({text,language:lang,rows:null,error:translateError(e instanceof Error?e.message:t(lang,"compareFailed"),lang)});}setInput("");return;
    }
    sendMessage({text});setInput("");
  }
  async function searchManual(e:React.FormEvent){e.preventDefault();setManualError("");try{const res=await fetch("/api/search",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...filters,listingType:filters.listingType,minPrice:filters.minPrice?Number(filters.minPrice):undefined,maxPrice:filters.maxPrice?Number(filters.maxPrice):undefined,minSizeSqm:filters.minSizeSqm?Number(filters.minSizeSqm):undefined,maxSizeSqm:filters.maxSizeSqm?Number(filters.maxSizeSqm):undefined,bedrooms:filters.bedrooms?Number(filters.bedrooms):undefined,mustHaves:["listingType","propertyType","neighbourhood","price","bedrooms","size","furnished","parking","reliableWater"],limit:8})});const data=await res.json() as {ok?:boolean;data?:Ranked[];error?:string};if(!res.ok)throw new Error(data.error);setManual(data.data??[]);}catch(err){setManualError(translateError(err instanceof Error?err.message:"Search failed.",language));}}
  return <main className="page-shell"><header className="topbar"><Link className="brand" href="/"><span className="brand-mark">H</span>HOVA</Link><nav className="desktop-nav"><Link href={`/properties?lang=${language}`}>{t(language,"browseHomes")}</Link><Link href="/engineers">Engineers</Link><a href="#how">{t(language,"howWorks")}</a><Link href="/admin">{t(language,"staff")}</Link></nav><details className="mobile-menu"><summary aria-label={t(language,"menu")}>{t(language,"menu")}</summary><div className="mobile-menu-panel"><Link href={`/properties?lang=${language}`}>{t(language,"browseHomes")}</Link><Link href="/engineers">Engineers</Link><a href="#how">{t(language,"howWorks")}</a><Link href="/admin">{t(language,"staff")}</Link></div></details><span className="city-pill">{t(language,"cityRegion")}</span></header>
    <section className="hero"><div className="hero-copy"><div className="eyebrow"><Sparkles size={15}/> {t(language,"heroEyebrow")}</div><h1>{t(language,"heroTitle")}</h1><p>{t(language,"heroDescription")}</p><div className="hero-actions"><button className="primary-button" onClick={()=>submit(t(language,"rentPrompt"))}>{t(language,"rentCta")}</button><button className="secondary-button" onClick={()=>submit(t(language,"buyPrompt"))}>{t(language,"buyCta")}</button><Link className="secondary-button" href="/engineers">{t(language,"engineerCta")}</Link></div><div className="trust-row"><span><Check size={15}/> {t(language,"trustPrice")}</span><span><Check size={15}/> {t(language,"trustLocation")}</span></div></div><div className="hero-art"><Image src="/images/property-placeholder.svg" width={1200} height={800} unoptimized alt={t(language,"heroAlt")}/><div className="art-caption"><MapPin size={14}/> {t(language,"city")}</div></div></section>
    <div className="workspace"><section className="chat-panel"><div className="panel-title"><div className="agent-avatar"><Sparkles size={18}/></div><div><b>HOVA</b><small><i/> {t(language,"assistantReady")}</small></div><button className="filter-toggle" onClick={()=>setShowFilters((visible)=>!visible)}><SlidersHorizontal size={16}/> {showFilters ? t(language,"closeFilters") : t(language,"filtersButton")}</button></div>
      <div className="chat-messages">{messages.length===0?<div className="welcome"><div className="welcome-icon"><MessageCircle size={20}/></div><h2>{t(language,"welcomeTitle")}</h2><p>{t(language,"welcomeDescription")}</p><div className="prompt-list">{examples.map((key,i)=><button key={i} onClick={()=>submit(t(language,key))}>{t(language,key)}<ArrowRight size={15}/></button>)}</div><div className="demo-note"><span className="demo-badge">{t(language,"demo")}</span> {t(language,"footerNote")}</div></div>:messages.map((m)=><div key={m.id} className={`message ${m.role}`}><div className="message-label">{m.role==="user"?t(language,"user"):t(language,"assistant")}</div><MessageContent message={m} selected={selected} toggle={toggle} onDone={()=>{}} language={language}/></div>)}
        {directCompare&&<><div className="message user"><div className="message-label">{t(directCompare.language,"user")}</div><p className="message-text">{directCompare.text}</p></div><div className="message assistant"><div className="message-label">HOVA</div>{directCompare.error?<p className="tool-error">{directCompare.error}</p>:<><p className="message-text">{t(directCompare.language,"compareFirstTwoReply")}</p>{directCompare.rows&&<ComparisonTable rows={directCompare.rows} language={directCompare.language}/>}</>}</div></>}
        {(status==="streaming"||status==="submitted")&&<div className="typing"><span/><span/><span/> {t(language,"loading")}</div>}{error&&<p className="chat-error">{t(language,"searchError")}</p>}</div>
      {selected.length>=2&&<div className="compare-bar"><span>{selected.length} {t(language,"selectedHomes")}</span><button onClick={()=>submit(`${t(language,"compareSelected")}: ${selected.join(", ")}`)}>{t(language,"compareSelected")} <ArrowRight size={14}/></button></div>}
      <form className="chat-input" onSubmit={(e)=>{e.preventDefault();void submit();}}><textarea value={input} onChange={(e)=>setInput(e.target.value)} maxLength={2000} placeholder={t(language,"chatPlaceholder")} rows={2}/><button aria-label={t(language,"sendMessage")} disabled={!input.trim()||status==="streaming"}><ArrowRight size={19}/></button></form><div className="input-footnote">{t(language,"inputLimit")} <span>{t(language,"inputHint")}</span></div>
    </section>
    <aside className={`manual-panel ${showFilters ? "manual-panel-open" : ""}`}><div className="manual-heading"><div className="filter-icon"><Search size={17}/></div><div><h2>{t(language,"preferFilter")}</h2><p>{t(language,"searchWithoutAI")}</p></div></div><form onSubmit={searchManual} className="filter-form"><label>{t(language,"listingType")}<select value={filters.listingType} onChange={e=>setFilters({...filters,listingType:e.target.value as "rent"|"sale"})}><option value="rent">{t(language,"rent")}</option><option value="sale">{t(language,"sale")}</option></select></label><label>{t(language,"propertyType")}<select value={filters.propertyType} onChange={e=>setFilters({...filters,propertyType:e.target.value as "house"|"apartment"|"office"})}><option value="house">{t(language,"house")}</option><option value="apartment">{t(language,"apartment")}</option><option value="office">{t(language,"office")}</option></select></label><label>{t(language,"location")}<select value={filters.neighbourhood} onChange={e=>setFilters({...filters,neighbourhood:e.target.value})}><option value="">{t(language,"anyArea")}</option>{["Jigjiga Yar","Shacabka","26 June","Ahmed Dhagah","Ibrahim Koodbuur","New Hargeisa"].map(n=><option key={n}>{n}</option>)}</select></label><div className="field-pair"><label>{t(language,"minPrice")} <input type="number" min="0" value={filters.minPrice} onChange={e=>setFilters({...filters,minPrice:e.target.value})}/></label><label>{t(language,"maxPrice")} <input type="number" min="0" value={filters.maxPrice} onChange={e=>setFilters({...filters,maxPrice:e.target.value})}/></label></div>{filters.propertyType === "office" && <div className="field-pair"><label>{t(language,"minSizeSqm")} <input type="number" min="0" value={filters.minSizeSqm} onChange={e=>setFilters({...filters,minSizeSqm:e.target.value})}/></label><label>{t(language,"maxSizeSqm")} <input type="number" min="0" value={filters.maxSizeSqm} onChange={e=>setFilters({...filters,maxSizeSqm:e.target.value})}/></label></div>}<label className={filters.propertyType === "office" ? "muted" : ""}>{t(language,"bedrooms")}<select disabled={filters.propertyType === "office"} value={filters.bedrooms} onChange={e=>setFilters({...filters,bedrooms:e.target.value})}><option value="">{t(language,"any")}</option>{[1,2,3,4].map(x=><option key={x}>{x}</option>)}</select></label><div className="check-list">{([["furnished","furnishedLabel"],["parking","parking"],["reliableWater","reliableWater"]] as const).map(([key,label])=><label key={key} className="check-row"><input type="checkbox" checked={filters[key]} onChange={e=>setFilters({...filters,[key]:e.target.checked})}/>{t(language,label)}</label>)}</div><button className="search-button"><Search size={15}/> {t(language,"searchHomes")}</button></form>
      {manualError&&<p className="tool-error">{manualError}</p>}{manual&&<div className="manual-results"><b>{manual.length?`${manual.length} ${t(language,"homesFound")}`:t(language,"noExact")}</b>{manual.map((item)=><PropertyCard key={item.property.id} item={item} selected={selected.includes(item.property.id)} onToggle={()=>toggle(item.property.id)} language={language}/>)}</div>}
      <div className="privacy-card"><ShieldCheck size={16}/><p>{t(language,"privacy")}</p></div></aside></div>
    <section id="how" className="how-section"><div><span className="eyebrow">{t(language,"howTitle")}</span><h2>{t(language,"howSubtitle")}</h2></div><div className="steps"><article><span>01</span><h3>{t(language,"step1Title")}</h3><p>{t(language,"step1Text")}</p></article><article><span>02</span><h3>{t(language,"step2Title")}</h3><p>{t(language,"step2Text")}</p></article><article><span>03</span><h3>{t(language,"step3Title")}</h3><p>{t(language,"step3Text")}</p></article></div></section>
    <footer><Link className="brand" href="/"><span className="brand-mark">H</span>HOVA</Link><span>{t(language,"footerNote")}</span><span>© HOVA</span></footer>
  </main>;
}
