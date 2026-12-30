"use client";

import { Fragment, Suspense, createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useChat } from "@ai-sdk/react";
import { usePathname, useSearchParams } from "next/navigation";
import { MapPin, MessageCircle, Send, X } from "lucide-react";
import type { Engineer, Property } from "@/lib/domain";
import { detectLanguage, t, translateError, type Language } from "@/lib/dictionary";
import { formatFutureAvailability } from "@/lib/presentation";

type Ranked = { property: Property; matched: string[]; unmet: string[]; isExactMatch: boolean; relaxedCriteria: string[]; score: number; priceTie: boolean; sortBy: "match" | "price_asc" | "price_desc" };
type Payload = { ok?: boolean; data?: unknown; error?: string };
type ChatContextValue = { openChat: (prompt?: string) => void; closeChat: () => void };
const ChatContext = createContext<ChatContextValue | null>(null);

export function useHovaChat() {
  const value = useContext(ChatContext);
  if (!value) throw new Error("useHovaChat must be used inside HovaShell");
  return value;
}

function useCurrentLanguage(): Language {
  const pathname = usePathname();
  const [language, setLanguage] = useState<Language>("en");
  useEffect(() => {
    const syncLanguage = () => setLanguage(new URLSearchParams(window.location.search).get("lang") === "so" ? "so" : "en");
    syncLanguage();
    window.addEventListener("popstate", syncLanguage);
    return () => window.removeEventListener("popstate", syncLanguage);
  }, [pathname]);
  return language;
}

export function HovaHeader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const language = useCurrentLanguage();
  const isHome = pathname === "/";
  const isListings = pathname === "/properties";
  const listingType = searchParams.get("type") === "sale" ? "sale" : "rent";
  const labels = language === "so" ? ["Hoy", "Kiro", "Iibso", "Injineerro"] : ["Home", "Rent", "Buy", "Engineers"];
  const href = (path: string) => `${path}${path.includes("?") ? "&" : "?"}lang=${language}`;
  return <header className={`reference-header hova-global-header ${isHome ? "home-header" : ""}`}>
    <Link className="reference-logo" href={href("/")} aria-label="HOVA home"><Image src="/logo.png" width={1274} height={361} unoptimized alt="HOVA" /><span className="sr-only">HOVA</span></Link>
    <nav className="reference-nav desktop-nav" aria-label={language === "so" ? "Hagidda bogga" : "Primary navigation"}>
      <Link className={isHome ? "active" : ""} href={href("/")}>{labels[0]}</Link>
      <Link className={isListings && listingType === "rent" ? "active" : ""} href={href("/properties?type=rent")}>{labels[1]}</Link>
      <Link className={isListings && listingType === "sale" ? "active" : ""} href={href("/properties?type=sale")}>{labels[2]}</Link>
      <Link className={pathname.startsWith("/engineers") ? "active" : ""} href={href("/engineers")}>{labels[3]}</Link>
    </nav>
    <details className="mobile-menu" onClick={(event) => { if (event.target instanceof Element && event.target.closest("a")) event.currentTarget.open = false; }}><summary aria-label="Menu">☰</summary><div className="mobile-menu-panel"><Link href={href("/")}>{labels[0]}</Link><Link href={href("/properties?type=rent")}>{labels[1]}</Link><Link href={href("/properties?type=sale")}>{labels[2]}</Link><Link href={href("/engineers")}>{labels[3]}</Link></div></details>
  </header>;
}

export function HovaFooter() {
  const language = useCurrentLanguage();
  return <footer className="hova-global-footer"><Link className="reference-logo" href={`/?lang=${language}`} aria-label="HOVA home"><Image src="/logo.png" width={1274} height={361} unoptimized alt="HOVA" /></Link><span>{language === "so" ? "Raadi, iibso, ama hel injineer HOVA." : "Rent, buy, or find an engineer with HOVA."}</span><span>{language === "so" ? "Liisaska iyo profiles-ku waa xog tijaabo ah." : "Fictional demo listings and profiles."}</span></footer>;
}

function readToolOutput(part: unknown): { name: string; payload: Payload } | null {
  if (!part || typeof part !== "object") return null;
  const item = part as { type?: string; output?: unknown };
  return item.type?.startsWith("tool-") && item.output !== undefined ? { name: item.type.slice(5), payload: item.output as Payload } : null;
}
function initials(name: string) { return name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase(); }
function readableTitle(title: string, language: Language) { return title.replace(/^Fictional office workspace \d+$/i, language === "so" ? "Xafiis diyaar ah" : "Ready office"); }
function MiniProperty({ item, language, onNavigate }: { item: Ranked; language: Language; onNavigate: () => void }) {
  const property = item.property;
  const availability = formatFutureAvailability(property.available_from, language);
  return <Link className="mini-card" href={`/properties/${property.id}?lang=${language}`} onNavigate={onNavigate}>
    <div className="mini-photo"><Image src={property.images[0] ?? "/images/property-placeholder.svg"} width={180} height={140} unoptimized alt={readableTitle(property.title, language)} /></div>
    <div className="mini-content"><strong>${property.price_usd}<small>{property.listing_type === "rent" ? t(language, "monthly") : t(language, "salePrice")}</small></strong><b>{readableTitle(property.title, language)}</b><span><MapPin size={13} />{property.neighbourhood} · {property.property_type === "office" ? `${property.size_sqm ?? "—"} ${t(language, "squareMetres")}` : `${property.bedrooms} ${t(language, "beds")}`}</span>{availability && <span>{t(language, "availableFrom")} {availability}</span>}<em>{language === "so" ? ({ house: "guri", apartment: "dabaq", office: "xafiis" }[property.property_type]) : property.property_type}</em></div>
  </Link>;
}
function MiniEngineer({ engineer, language, onNavigate }: { engineer: Engineer; language: Language; onNavigate: () => void }) {
  const hasPhoto = Boolean(engineer.photo) && !engineer.photo.includes("engineer-placeholder");
  const specialty = engineer.specialty === "water_plumbing" ? (language === "so" ? "Biyo iyo tuubooyin" : "Water & plumbing") : `${engineer.specialty[0]!.toLocaleUpperCase()}${engineer.specialty.slice(1)} ${language === "so" ? "injineer" : "engineer"}`;
  return <Link className="mini-card engineer-mini" href={`/engineers/${engineer.id}?lang=${language}`} onNavigate={onNavigate}><div className="mini-avatar">{hasPhoto ? <Image src={engineer.photo} width={100} height={100} unoptimized alt={engineer.name} /> : initials(engineer.name)}</div><div className="mini-content"><b>{engineer.name}</b><span>{specialty} · {engineer.neighbourhood}</span><span className="star">★ {engineer.rating.toFixed(1)} <small>({engineer.review_count} {language === "so" ? "dib-u-eegis" : "reviews"})</small></span><span>{engineer.years_experience} {language === "so" ? "sano oo khibrad ah" : "years experience"}</span><em>{language === "so" ? "Profile tijaabo ah" : "Demo profile"}</em></div></Link>;
}
function ToolResult({ part, language, onNavigate }: { part: { name: string; payload: Payload }; language: Language; onNavigate: () => void }) {
  if (!part.payload.ok || !part.payload.data) return part.payload.error ? <p className="chat-error">{translateError(part.payload.error, language)}</p> : null;
  if (part.name === "search_properties" && Array.isArray(part.payload.data)) { const rows = part.payload.data as Ranked[]; const offices = rows.filter((row) => row.property.property_type === "office"); return <div className="chat-results"><p className="chat-result-label">{offices.length === rows.length && offices.length ? `${offices.length} ${language === "so" ? "xafiis ayaa la helay" : "offices found"}` : `${rows.length} ${t(language, "availableHomes")}`}</p>{rows.map((row) => <MiniProperty key={row.property.id} item={row} language={language} onNavigate={onNavigate} />)}</div>; }
  if ((part.name === "search_engineers" || part.name === "compare_engineers") && Array.isArray(part.payload.data)) return <div className="chat-results">{(part.payload.data as Engineer[]).map((engineer) => <MiniEngineer key={engineer.id} engineer={engineer} language={language} onNavigate={onNavigate} />)}</div>;
  if (part.name === "get_engineer_details" && !Array.isArray(part.payload.data)) return <div className="chat-results"><MiniEngineer engineer={part.payload.data as Engineer} language={language} onNavigate={onNavigate} /></div>;
  return null;
}
function formatAssistantText(text: string): ReactNode { return text.split(/(\*\*[^*]+\*\*)/g).map((chunk, index) => chunk.startsWith("**") && chunk.endsWith("**") ? <strong key={index}>{chunk.slice(2, -2)}</strong> : <Fragment key={index}>{chunk}</Fragment>); }

function ChatPanel({ open, onOpen, onClose, initialPrompt }: { open: boolean; onOpen: () => void; onClose: () => void; initialPrompt: string }) {
  const [input, setInput] = useState(""); const [language, setLanguage] = useState<Language>("en"); const sentPrompt = useRef("");
  const { messages, sendMessage, status, error } = useChat({ transport: new DefaultChatTransport({ api: "/api/chat" }) });
  const submit = (text = input) => { if (!text.trim() || status === "streaming" || status === "submitted") return; const nextLanguage = detectLanguage(text); setLanguage(nextLanguage); sendMessage({ text }); setInput(""); };
  useEffect(() => { if (open && initialPrompt.trim() && sentPrompt.current !== initialPrompt) { sentPrompt.current = initialPrompt; const nextLanguage = detectLanguage(initialPrompt); setLanguage(nextLanguage); sendMessage({ text: initialPrompt }); } }, [open, initialPrompt, sendMessage]);
  useEffect(() => { const onKey = (event: KeyboardEvent) => { if (event.key === "Escape" && open) onClose(); }; window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey); }, [open, onClose]);
  useEffect(() => {
    const viewport = window.visualViewport;
    const syncViewport = () => {
      const height = viewport?.height ?? window.innerHeight;
      const offsetTop = viewport?.offsetTop ?? 0;
      const bottom = Math.max(0, window.innerHeight - height - offsetTop);
      document.documentElement.style.setProperty("--chat-visible-viewport-height", `${height}px`);
      document.documentElement.style.setProperty("--chat-visible-viewport-bottom", `${bottom}px`);
    };
    syncViewport();
    viewport?.addEventListener("resize", syncViewport);
    viewport?.addEventListener("scroll", syncViewport);
    window.addEventListener("resize", syncViewport);
    return () => {
      viewport?.removeEventListener("resize", syncViewport);
      viewport?.removeEventListener("scroll", syncViewport);
      window.removeEventListener("resize", syncViewport);
      document.documentElement.style.removeProperty("--chat-visible-viewport-height");
      document.documentElement.style.removeProperty("--chat-visible-viewport-bottom");
    };
  }, []);
  return <><button id="chat-fab" className="chat-fab" type="button" style={{ height: 56, minHeight: 56, justifyContent: "center", gap: 8, padding: "0 18px" }} onClick={() => open ? onClose() : onOpen()} aria-label={language === "so" ? "Fur HOVA" : "Ask HOVA"}><MessageCircle size={17} aria-hidden="true" /><span>{language === "so" ? "Weydii HOVA" : "Ask HOVA"}</span></button>
    {open && <button className="chat-backdrop is-open" type="button" onClick={onClose} aria-label={language === "so" ? "Xir wada sheekaysiga" : "Close chat"} />}
    <aside className={`hova-chat ${open ? "is-open" : ""}`} aria-label={language === "so" ? "Kaaliyaha HOVA" : "HOVA assistant"} aria-hidden={!open}>
      <div className="chat-top"><div className="chat-brand"><Image src="/logo.png" width={1274} height={361} unoptimized alt="HOVA" /><strong>HOVA</strong><span>{language === "so" ? "Kaaliye" : "Assistant"}</span></div><button type="button" className="icon-button" onClick={onClose} aria-label={language === "so" ? "Xir" : "Close"}><X size={20} /></button></div>
      <div className="chat-messages">{messages.length === 0 ? <div className="chat-welcome"><p className="bot-bubble">{language === "so" ? "Maxaad raadinaysaa?" : "What are you looking for?"}</p><div className="chat-suggestions"><button onClick={() => submit(language === "so" ? "I tus xafiisyada ugu fiican ee la kirayn karo" : "Show me the best office to rent")}>{language === "so" ? "Raadi xafiis" : "Find an office"}</button><button onClick={() => submit(language === "so" ? "Waa kuma injineerka ugu fiican?" : "Who is the best engineer?")}>{language === "so" ? "Raadi injineer" : "Find an engineer"}</button></div></div> : messages.map((message: UIMessage) => <div key={message.id} className={`chat-message ${message.role === "user" ? "user-message" : "assistant-message"}`}>{message.parts.map((part, index) => { if (part.type === "text") return <p key={index} className={message.role === "user" ? "me-bubble" : "bot-bubble"}>{formatAssistantText(part.text)}</p>; const result = readToolOutput(part); return result ? <ToolResult key={index} part={result} language={language} onNavigate={onClose} /> : null; })}</div>)}{(status === "streaming" || status === "submitted") && <p className="bot-bubble">{t(language, "loading")}</p>}{error && <p className="chat-error">{t(language, "searchError")}</p>}</div>
      <form className="chat-ask" onSubmit={(event) => { event.preventDefault(); submit(); }}><input value={input} onChange={(event) => setInput(event.target.value)} aria-label={language === "so" ? "Fariin" : "Message"} placeholder={language === "so" ? "Weydii wax kasta…" : "Ask anything…"} /><button className="chat-send" disabled={!input.trim() || status === "streaming"} aria-label={language === "so" ? "Dir" : "Send"}><Send size={17} /></button></form>
    </aside></>;
}

export function HovaShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false); const [initialPrompt, setInitialPrompt] = useState("");
  const openChat = (prompt = "") => { setInitialPrompt(prompt); setOpen(true); };
  return <ChatContext.Provider value={{ openChat, closeChat: () => setOpen(false) }}>
    <div className="hova-shell"><Suspense fallback={<HeaderFallback />}><HovaHeader /></Suspense>{children}<HovaFooter /></div>
    <ChatPanel open={open} onOpen={() => setOpen(true)} onClose={() => setOpen(false)} initialPrompt={initialPrompt} />
  </ChatContext.Provider>;
}

function HeaderFallback() {
  return <header className="reference-header hova-global-header">
    <Link className="reference-logo" href="/?lang=en" aria-label="HOVA home"><Image src="/logo.png" width={1274} height={361} unoptimized alt="HOVA" /></Link>
    <nav className="reference-nav desktop-nav" aria-label="Primary navigation"><Link href="/?lang=en">Home</Link><Link href="/properties?type=rent&lang=en">Rent</Link><Link href="/properties?type=sale&lang=en">Buy</Link><Link href="/engineers?lang=en">Engineers</Link></nav>
    <details className="mobile-menu"><summary aria-label="Menu">☰</summary><div className="mobile-menu-panel"><Link href="/?lang=en">Home</Link><Link href="/properties?type=rent&lang=en">Rent</Link><Link href="/properties?type=sale&lang=en">Buy</Link><Link href="/engineers?lang=en">Engineers</Link></div></details>
  </header>;
}
