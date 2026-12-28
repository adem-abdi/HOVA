"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useChat } from "@ai-sdk/react";
import { ArrowRight, BedDouble, Check, ClipboardList, MapPin, MessageCircle, Search, ShieldCheck, Sparkles, Waves } from "lucide-react";
import type { Property } from "@/lib/domain";

type Ranked = { property: Property; matched: string[]; unmet: string[]; isExactMatch: boolean; relaxedCriteria: string[]; score: number };
type Payload = { ok?: boolean; data?: unknown; error?: string };
const examples = [
  "I'm arriving in Hargeisa on 15 January 2027. Find a furnished two-bedroom home near Jigjiga Yar for $400–$600, with parking and reliable water.",
  "Show me available two-bedroom homes in Shacabka under $500 a month.",
  "Compare hova-001 with hova-002.",
];

function readToolOutput(part: unknown): { name: string; payload: Payload } | null {
  if (!part || typeof part !== "object") return null;
  const p = part as { type?: string; output?: unknown; state?: string };
  if (!p.type?.startsWith("tool-") || p.output === undefined) return null;
  return { name: p.type.slice(5), payload: p.output as Payload };
}
function PropertyCard({ item, selected, onToggle }: { item: Ranked | Property; selected: boolean; onToggle: () => void }) {
  const p = "property" in item ? item.property : item;
  const exact = "isExactMatch" in item ? item.isExactMatch : true;
  const matched = "matched" in item ? item.matched : [];
  const unmet = "unmet" in item ? item.unmet : [];
  const relaxed = "relaxedCriteria" in item ? item.relaxedCriteria : [];
  return <article className="property-card">
    <Link className="card-image" href={`/properties/${p.id}`}><Image src={p.images[0] ?? "/images/property-placeholder.svg"} width={1200} height={800} unoptimized alt="Illustrated demo home"/><span className="demo-badge">Demo data</span></Link>
    <div className="card-content">
      <div className="card-title-row"><div><h3>{p.title}</h3><p className="location"><MapPin size={14}/>{p.neighbourhood} · approximate area</p></div><strong className="rent">${p.monthly_rent_usd}<small>/mo</small></strong></div>
      <div className="facts"><span><BedDouble size={15}/>{p.bedrooms} beds</span><span>{p.bathrooms} baths</span><span><Waves size={15}/>{p.water_reliability} water</span></div>
      <p className="match-note">{exact ? "Matches your essential needs" : "Closest alternative · not an exact match"}</p>
      {!!matched.length && <p className="criteria">Matches: {matched.join(" · ")}</p>}
      {!!unmet.length && <p className="criteria muted">Doesn’t match: {unmet.join(" · ")}</p>}
      {!!relaxed.length && <p className="criteria relaxed">Relaxed: {relaxed.join(" · ")}</p>}
      <div className="card-footer"><span className={`verify ${p.verification_status}`}><ShieldCheck size={14}/>{p.verification_status === "verified" ? "Verified" : "Not verified"}</span><label className="compare-check"><input type="checkbox" checked={selected} onChange={onToggle}/> Compare</label></div>
    </div>
  </article>;
}
function ViewingCard({ draft, onDone }: { draft: { propertyId: string; title: string; neighbourhood: string; preferredDate: string; preferredTime: string }; onDone: () => void }) {
  const [name, setName] = useState(""); const [phone, setPhone] = useState(""); const [busy, setBusy] = useState(false); const [message, setMessage] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMessage("");
    try {
      const keyName = `hova-viewing-${draft.propertyId}-${draft.preferredDate}`;
      let key = sessionStorage.getItem(keyName); if (!key) { key = crypto.randomUUID(); sessionStorage.setItem(keyName, key); }
      const res = await fetch("/api/viewing-requests", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ propertyId: draft.propertyId, customerName: name, phone, preferredDate: draft.preferredDate, preferredTime: draft.preferredTime, idempotencyKey: key }) });
      const data = await res.json() as { reference?: string; error?: string; status?: string };
      if (!res.ok) throw new Error(data.error ?? "Request failed.");
      setMessage(`Request reference ${data.reference}. Status: pending. Staff will confirm separately.`); onDone();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not submit."); } finally { setBusy(false); }
  }
  return <div className="confirm-card"><div className="confirm-heading"><ClipboardList size={18}/><strong>Request a viewing</strong><span className="approval-tag">Your approval needed</span></div><p><b>{draft.title}</b> · {draft.neighbourhood}<br/>Preferred date: {draft.preferredDate}{draft.preferredTime ? ` · ${draft.preferredTime}` : ""}</p><form onSubmit={submit} className="confirm-form"><input required minLength={2} maxLength={100} autoComplete="name" placeholder="Your name" value={name} onChange={(e)=>setName(e.target.value)}/><input required minLength={7} maxLength={30} autoComplete="tel" placeholder="Phone number" value={phone} onChange={(e)=>setPhone(e.target.value)}/><p className="privacy-note">Your contact details go securely to HOVA staff only, not to the AI.</p><button className="primary-button" disabled={busy}>{busy ? "Sending…" : "Confirm request"}</button></form>{message && <p className="request-message" role="status">{message}</p>}</div>;
}
function ToolResults({ part, selected, toggle, onDone }: { part: { name: string; payload: Payload }; selected: string[]; toggle: (id: string) => void; onDone: () => void }) {
  const {name,payload}=part; if (!payload.ok || !payload.data) return payload.error ? <p className="tool-error">{payload.error}</p> : null;
  if (name === "search_properties" && Array.isArray(payload.data)) {
    const results = payload.data as Ranked[];
    return <div className="tool-results">{results.length ? <><p className="result-label">{results.some((r)=>!r.isExactMatch) ? "Closest alternatives (not exact matches)" : `${results.length} available homes ranked for you`}</p>{results.map((r)=><PropertyCard key={r.property.id} item={r} selected={selected.includes(r.property.id)} onToggle={()=>toggle(r.property.id)}/>)}</> : <p>No available rentals matched. Try a wider budget, a nearby neighbourhood, or fewer must-haves.</p>}</div>;
  }
  if (name === "prepare_viewing_request") {
    const d = payload.data as {propertyId:string;title:string;neighbourhood:string;preferredDate:string;preferredTime:string;opensConfirmationForm?:boolean};
    return d.opensConfirmationForm ? <ViewingCard draft={d} onDone={onDone}/> : null;
  }
  if (name === "compare_properties" && Array.isArray(payload.data)) {
    const rows=payload.data as Array<{id:string;title:string;price:number;location:string;bedrooms:number;bathrooms:number;furnished:boolean;parking:boolean;water:string;availability:string;verification:string}>;
    return <div className="comparison"><h4>Side-by-side comparison</h4><div className="comparison-scroll"><table><thead><tr><th>Home</th>{rows.map(r=><th key={r.id}><a href={`/properties/${r.id}`}>{r.title}</a></th>)}</tr></thead><tbody>{[["Rent/mo",...rows.map(r=>`$${r.price}`)],["Location",...rows.map(r=>r.location)],["Rooms",...rows.map(r=>`${r.bedrooms} bed · ${r.bathrooms} bath`)],["Furnished",...rows.map(r=>r.furnished?"Yes":"No")],["Parking",...rows.map(r=>r.parking?"Yes":"No")],["Water",...rows.map(r=>r.water)],["Availability",...rows.map(r=>r.availability)],["Verification",...rows.map(r=>r.verification)]].map((row,i)=><tr key={i}>{row.map((cell,j)=>j===0?<th key={j}>{cell}</th>:<td key={j}>{cell}</td>)}</tr>)}</tbody></table></div></div>;
  }
  return null;
}
function MessageContent({ message, selected, toggle, onDone }: { message: UIMessage; selected: string[]; toggle: (id: string) => void; onDone: () => void }) {
  return <>{message.parts.map((part,index)=>{
    if (part.type === "text") return <p key={index} className="message-text">{part.text}</p>;
    const result=readToolOutput(part);
    return result ? <ToolResults key={index} part={result} selected={selected} toggle={toggle} onDone={onDone}/> : null;
  })}</>;
}

export default function Home() {
  const [input,setInput]=useState(""); const [selected,setSelected]=useState<string[]>([]); const [manual,setManual]=useState<Ranked[]|null>(null); const [manualError,setManualError]=useState(""); const [filters,setFilters]=useState({neighbourhood:"Jigjiga Yar",minRent:"400",maxRent:"600",bedrooms:"2",furnished:true,parking:true,reliableWater:true});
  const {messages,sendMessage,status,error}=useChat({transport:new DefaultChatTransport({api:"/api/chat"})});
  function toggle(id:string){setSelected((old)=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);}
  function submit(text=input){if(!text.trim()||status==="streaming"||status==="submitted")return;sendMessage({text});setInput("");}
  async function searchManual(e:React.FormEvent){e.preventDefault();setManualError("");try{const res=await fetch("/api/search",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...filters,minRent:filters.minRent?Number(filters.minRent):undefined,maxRent:filters.maxRent?Number(filters.maxRent):undefined,bedrooms:filters.bedrooms?Number(filters.bedrooms):undefined,mustHaves:["neighbourhood","price","bedrooms","furnished","parking","reliableWater"],limit:8})});const data=await res.json() as {ok?:boolean;data?:Ranked[];error?:string};if(!res.ok)throw new Error(data.error);setManual(data.data??[]);}catch(err){setManualError(err instanceof Error?err.message:"Search failed.");}}
  return <main className="page-shell"><header className="topbar"><Link className="brand" href="/"><span className="brand-mark">H</span>HOVA</Link><nav><Link href="/properties">Browse homes</Link><a href="#how">How it works</a><Link href="/admin">Staff</Link></nav><span className="city-pill">Hargeisa first <span>·</span> Somaliland</span></header>
    <section className="hero"><div className="hero-copy"><div className="eyebrow"><Sparkles size={15}/> YOUR NEXT HOME, MADE SIMPLER</div><h1>Find a place<br/>that feels like <em>home.</em></h1><p>Tell HOVA what you need. Compare homes across Hargeisa and request a viewing when you’re ready.</p><div className="trust-row"><span><Check size={15}/> Clear monthly prices</span><span><Check size={15}/> Location-aware matches</span></div></div><div className="hero-art"><Image src="/images/property-placeholder.svg" width={1200} height={800} unoptimized alt="Illustration of a Hargeisa home"/><div className="art-caption"><MapPin size={14}/> Hargeisa, Somaliland</div></div></section>
    <div className="workspace"><section className="chat-panel"><div className="panel-title"><div className="agent-avatar"><Sparkles size={18}/></div><div><b>HOVA assistant</b><small><i/> Ready to help you find a home</small></div></div>
      <div className="chat-messages">{messages.length===0?<div className="welcome"><div className="welcome-icon"><MessageCircle size={20}/></div><h2>What does home look like for you?</h2><p>Share your budget, preferred area and any must-haves. I’ll search available rentals across Hargeisa.</p><div className="prompt-list">{examples.map((x,i)=><button key={i} onClick={()=>submit(x)}>{x}<ArrowRight size={15}/></button>)}</div><div className="demo-note"><span className="demo-badge">Demo data</span> Every home is fictional and for demonstration only.</div></div>:messages.map((m)=><div key={m.id} className={`message ${m.role}`}><div className="message-label">{m.role==="user"?"You":"HOVA"}</div><MessageContent message={m} selected={selected} toggle={toggle} onDone={()=>{}}/></div>)}
        {(status==="streaming"||status==="submitted")&&<div className="typing"><span/><span/><span/> Finding the right homes…</div>}{error&&<p className="chat-error">The assistant couldn’t respond. Use the manual filters below to keep searching.</p>}</div>
      {selected.length>=2&&<div className="compare-bar"><span>{selected.length} homes selected</span><button onClick={()=>submit(`Compare these property IDs using your comparison tool: ${selected.join(", ")}`)}>Compare selected <ArrowRight size={14}/></button></div>}
      <form className="chat-input" onSubmit={(e)=>{e.preventDefault();submit();}}><textarea value={input} onChange={(e)=>setInput(e.target.value)} maxLength={2000} placeholder="Describe the home you’re looking for…" rows={2}/><button aria-label="Send message" disabled={!input.trim()||status==="streaming"}><ArrowRight size={19}/></button></form><div className="input-footnote">Up to 2,000 characters <span>AI matches are based on available demo listings.</span></div>
    </section>
    <aside className="manual-panel"><div className="manual-heading"><div className="filter-icon"><Search size={17}/></div><div><h2>Prefer to filter?</h2><p>Search the same listings without AI.</p></div></div><form onSubmit={searchManual} className="filter-form"><label>Neighbourhood<select value={filters.neighbourhood} onChange={e=>setFilters({...filters,neighbourhood:e.target.value})}><option value="">Any area</option>{["Jigjiga Yar","Shacabka","26 June","Ahmed Dhagah","Ibrahim Koodbuur","New Hargeisa"].map(n=><option key={n}>{n}</option>)}</select></label><div className="field-pair"><label>Min rent <input type="number" min="0" value={filters.minRent} onChange={e=>setFilters({...filters,minRent:e.target.value})}/></label><label>Max rent <input type="number" min="0" value={filters.maxRent} onChange={e=>setFilters({...filters,maxRent:e.target.value})}/></label></div><label>Bedrooms<select value={filters.bedrooms} onChange={e=>setFilters({...filters,bedrooms:e.target.value})}><option value="">Any</option>{[1,2,3,4].map(x=><option key={x}>{x}</option>)}</select></label><div className="check-list">{([["furnished","Furnished"],["parking","Parking"],["reliableWater","Reliable water"]] as const).map(([key,label])=><label key={key} className="check-row"><input type="checkbox" checked={filters[key]} onChange={e=>setFilters({...filters,[key]:e.target.checked})}/>{label}</label>)}</div><button className="search-button"><Search size={15}/> Search homes</button></form>
      {manualError&&<p className="tool-error">{manualError}</p>}{manual&&<div className="manual-results"><b>{manual.length?`${manual.length} homes found`:"No exact matches"}</b>{manual.map((item)=><PropertyCard key={item.property.id} item={item} selected={selected.includes(item.property.id)} onToggle={()=>toggle(item.property.id)}/>)}</div>}
      <div className="privacy-card"><ShieldCheck size={16}/><p>Your contact details are only shared with HOVA staff when you confirm a viewing request.</p></div></aside></div>
    <section id="how" className="how-section"><div><span className="eyebrow">A CLEARER WAY TO FIND A RENTAL</span><h2>From search to viewing,<br/>you stay in control.</h2></div><div className="steps"><article><span>01</span><h3>Tell us what matters</h3><p>Share your budget, move-in date, area, and non-negotiables.</p></article><article><span>02</span><h3>Compare clear options</h3><p>See rent, facilities, area and availability side by side.</p></article><article><span>03</span><h3>Request only when ready</h3><p>Your viewing request is submitted only after you confirm.</p></article></div></section>
    <footer><Link className="brand" href="/"><span className="brand-mark">H</span>HOVA</Link><span>Fictional demo listings · Approximate locations · Staff confirm every viewing</span><span>© HOVA</span></footer>
  </main>;
}
