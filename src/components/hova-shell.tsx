"use client";

import { Fragment, createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useChat } from "@ai-sdk/react";
import { usePathname } from "next/navigation";
import { MapPin, Send, X } from "lucide-react";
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

export function HovaHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  return <header className={`reference-header hova-global-header ${isHome ? "home-header" : ""}`}>
    <Link className="reference-logo" href="/" aria-label="HOVA home"><Image src="/logo.png" width={180} height={40} unoptimized alt="HOVA" /><span className="sr-only">HOVA</span></Link>
    <nav className="reference-nav desktop-nav" aria-label="Primary navigation"><Link className={isHome ? "active" : ""} href="/">Home</Link><Link className={pathname.startsWith("/properties") ? "active" : ""} href="/properties?type=rent">Rent</Link><Link className={pathname.startsWith("/properties") ? "active" : ""} href="/properties?type=sale">Buy</Link><Link className={pathname.startsWith("/engineers") ? "active" : ""} href="/engineers">Engineers</Link><Link href="/admin">Staff</Link></nav>
    <details className="mobile-menu"><summary aria-label="Menu">Menu</summary><div className="mobile-menu-panel"><Link href="/">Home</Link><Link href="/properties?type=rent">Rent</Link><Link href="/properties?type=sale">Buy</Link><Link href="/engineers">Engineers</Link><Link href="/admin">Staff</Link></div></details>
    <Link className="language-button" href={`${pathname}${pathname.includes("?") ? "&" : "?"}lang=so`}>Soomaali</Link>
  </header>;
}

export function HovaFooter() {
  return <footer className="hova-global-footer"><Link className="reference-logo" href="/"><Image src="/logo.png" width={180} height={40} unoptimized alt="HOVA" /></Link><span>Rent, buy, or find an engineer with HOVA.</span></footer>;
}

function readToolOutput(part: unknown): { name: string; payload: Payload } | null {
  if (!part || typeof part !== "object") return null;
  const item = part as { type?: string; output?: unknown };
  return item.type?.startsWith("tool-") && item.output !== undefined ? { name: item.type.slice(5), payload: item.output as Payload } : null;
}
function initials(name: string) { return name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase(); }
function MiniProperty({ item, language }: { item: Ranked; language: Language }) {
  const property = item.property; const isOffice = property.property_type === "office"; const availability = formatFutureAvailability(property.available_from, language);
  return <Link className="mini-card" href={`/properties/${property.id}`}><div className="mini-placeholder">{isOffice ? "▦" : "⌂"}</div><div className="mini-content"><strong>${property.price_usd}<small>{property.listing_type === "rent" ? t(language, "monthly") : t(language, "salePrice")}</small></strong><b>{property.title.replace(/^Fictional office workspace \d+$/i, language === "so" ? "Xafiis diyaar ah" : "Ready office")}</b><span><MapPin size={13}/>{property.neighbourhood} · {isOffice ? `${property.size_sqm ?? "—"} ${t(language, "squareMetres")}` : `${property.bedrooms} ${t(language, "beds")}`}</span>{availability && <span>{t(language, "availableFrom")} {availability}</span>}<em>{isOffice ? (language === "so" ? "xafiis" : "office") : t(language, property.property_type)}</em></div></Link>;
}
function MiniEngineer({ engineer, language }: { engineer: Engineer; language: Language }) {
  const specialty = engineer.specialty === "water_plumbing" ? (language === "so" ? "Biyo iyo tuubooyin" : "Water & plumbing") : `${engineer.specialty[0]!.toLocaleUpperCase()}${engineer.specialty.slice(1)} ${language === "so" ? "injineer" : "engineer"}`;
  return <Link className="mini-card engineer-mini" href={`/engineers/${engineer.id}`}><div className="mini-avatar">{initials(engineer.name)}</div><div className="mini-content"><b>{engineer.name}</b><span>{specialty} · {engineer.neighbourhood}</span><span className="star">★ {engineer.rating.toFixed(1)} <small>({engineer.review_count} {language === "so" ? "dib-u-eegis" : "reviews"})</small></span><span>{engineer.years_experience} {language === "so" ? "sano oo khibrad ah" : "years experience"}</span></div></Link>;
}
function ToolResult({ part, language }: { part: { name: string; payload: Payload }; language: Language }) {
  if (!part.payload.ok || !part.payload.data) return part.payload.error ? <p className="chat-error">{translateError(part.payload.error, language)}</p> : null;
  if (part.name === "search_properties" && Array.isArray(part.payload.data)) { const rows = part.payload.data as Ranked[]; const offices = rows.filter((row) => row.property.property_type === "office"); return <div className="chat-results"><p className="chat-result-label">{offices.length === rows.length && offices.length ? `${offices.length} ${language === "so" ? "xafiis ayaa la helay" : "offices found"}` : `${rows.length} ${t(language, "availableHomes")}`}</p>{rows.map((row) => <MiniProperty key={row.property.id} item={row} language={language}/>)}</div>; }
  if ((part.name === "search_engineers" || part.name === "compare_engineers") && Array.isArray(part.payload.data)) return <div className="chat-results">{(part.payload.data as Engineer[]).map((engineer) => <MiniEngineer key={engineer.id} engineer={engineer} language={language}/>)}</div>;
  if (part.name === "get_engineer_details" && !Array.isArray(part.payload.data)) return <div className="chat-results"><MiniEngineer engineer={part.payload.data as Engineer} language={language}/></div>;
  return null;
}
function formatAssistantText(text: string): ReactNode { return text.split(/(\*\*[^*]+\*\*)/g).map((chunk, index) => chunk.startsWith("**") && chunk.endsWith("**") ? <strong key={index}>{chunk.slice(2, -2)}</strong> : <Fragment key={index}>{chunk}</Fragment>); }

function ChatPanel({ open, onOpen, onClose, initialPrompt }: { open: boolean; onOpen: () => void; onClose: () => void; initialPrompt: string }) {
  const [input, setInput] = useState(""); const [language, setLanguage] = useState<Language>("en"); const sentPrompt = useRef("");
  const { messages, sendMessage, status, error } = useChat({ transport: new DefaultChatTransport({ api: "/api/chat" }) });
  const submit = (text = input) => { if (!text.trim() || status === "streaming" || status === "submitted") return; const nextLanguage = detectLanguage(text); setLanguage(nextLanguage); sendMessage({ text }); setInput(""); };
  useEffect(() => { if (open && initialPrompt.trim() && sentPrompt.current !== initialPrompt) { sentPrompt.current = initialPrompt; const nextLanguage = detectLanguage(initialPrompt); setLanguage(nextLanguage); sendMessage({ text: initialPrompt }); } }, [open, initialPrompt, sendMessage]);
  useEffect(() => { const onKey = (event: KeyboardEvent) => { if (event.key === "Escape" && open) onClose(); }; window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey); }, [open, onClose]);
  return <><button id="chat-fab" className="chat-fab" type="button" onClick={() => open ? onClose() : onOpen()} aria-label={language === "so" ? "Fur HOVA" : "Ask HOVA"}><span className="chat-fab-logo"><Image src="/logo.png" width={34} height={34} unoptimized alt="HOVA" /></span><span>{language === "so" ? "Weydii HOVA" : "Ask HOVA"}</span></button><aside className={`hova-chat ${open ? "is-open" : ""}`} aria-label="HOVA assistant"><div className="chat-top"><div className="chat-brand"><Image src="/logo.png" width={42} height={32} unoptimized alt="HOVA"/><strong>HOVA</strong><span>{language === "so" ? "Kaaliye" : "Assistant"}</span></div><button type="button" className="icon-button" onClick={onClose} aria-label={language === "so" ? "Xir" : "Close"}><X size={20}/></button></div><div className="chat-messages">{messages.length === 0 ? <div className="chat-welcome"><p className="bot-bubble">{language === "so" ? "Maxaad raadinaysaa?" : "What are you looking for?"}</p><div className="chat-suggestions"><button onClick={() => submit(language === "so" ? "I tus xafiisyada ugu fiican ee la kirayn karo" : "Show me the best office to rent")}>{language === "so" ? "Raadi xafiis" : "Find an office"}</button><button onClick={() => submit(language === "so" ? "Waa kuma injineerka ugu fiican?" : "Who is the best engineer?")}>{language === "so" ? "Raadi injineer" : "Find an engineer"}</button></div></div> : messages.map((message: UIMessage) => <div key={message.id} className={`chat-message ${message.role === "user" ? "user-message" : "assistant-message"}`}>{message.parts.map((part, index) => { if (part.type === "text") return <p key={index} className={message.role === "user" ? "me-bubble" : "bot-bubble"}>{formatAssistantText(part.text)}</p>; const result = readToolOutput(part); return result ? <ToolResult key={index} part={result} language={language}/> : null; })}</div>)}{(status === "streaming" || status === "submitted") && <p className="bot-bubble">{t(language, "loading")}</p>}{error && <p className="chat-error">{t(language, "searchError")}</p>}</div><form className="chat-ask" onSubmit={(event) => { event.preventDefault(); submit(); }}><input value={input} onChange={(event) => setInput(event.target.value)} aria-label={language === "so" ? "Fariin" : "Message"} placeholder={language === "so" ? "Weydii wax kasta…" : "Ask anything…"}/><button className="chat-send" disabled={!input.trim() || status === "streaming"} aria-label={language === "so" ? "Dir" : "Send"}><Send size={17}/></button></form></aside></>;
}

export function HovaShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false); const [initialPrompt, setInitialPrompt] = useState("");
  const openChat = (prompt = "") => { setInitialPrompt(prompt); setOpen(true); };
  return <ChatContext.Provider value={{ openChat, closeChat: () => setOpen(false) }}><div className="hova-shell"><HovaHeader/>{children}<HovaFooter/></div><ChatPanel open={open} onOpen={() => setOpen(true)} onClose={() => setOpen(false)} initialPrompt={initialPrompt}/></ChatContext.Provider>;
}
