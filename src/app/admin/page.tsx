"use client";

import { useEffect, useState, type FormEvent } from "react";
import { LockKeyhole, RefreshCw, ShieldCheck } from "lucide-react";
import type { Language } from "@/lib/dictionary";

type RequestRow = {
  id: string;
  property_id: string;
  property_title: string;
  property_neighbourhood: string;
  customer_name: string;
  phone: string;
  preferred_date: string;
  preferred_time: string;
  note: string;
  status: "pending" | "confirmed" | "declined";
  created_at: string;
};
type AdminResponse = { requests?: RequestRow[]; error?: string };

function formattedDate(value: string, language: Language, includeTime = false) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return language === "so" ? "Taariikh lama hayo" : "Date unavailable";
  return new Intl.DateTimeFormat(language === "so" ? "so-SO" : "en-GB", includeTime
    ? { dateStyle: "medium", timeStyle: "short" }
    : { dateStyle: "medium" }).format(date);
}

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [logged, setLogged] = useState(false);
  const [rows, setRows] = useState<RequestRow[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);
  const [language, setLanguage] = useState<Language>("en");
  const so = language === "so";

  async function load() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin", { cache: "no-store" });
      if (response.status === 401) { setLogged(false); return; }
      const data = await response.json() as AdminResponse;
      if (!response.ok) throw new Error(data.error);
      setRows(data.requests ?? []);
      setLogged(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load requests.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    const syncLanguage = () => setLanguage(new URLSearchParams(window.location.search).get("lang") === "so" ? "so" : "en");
    syncLanguage();
    let active = true;
    async function checkSession() {
      try {
        const response = await fetch("/api/admin", { cache: "no-store" });
        if (!active) return;
        if (response.status === 401) { setLogged(false); return; }
        const data = await response.json() as AdminResponse;
        if (!response.ok) throw new Error(data.error);
        setRows(data.requests ?? []);
        setLogged(true);
      } catch (cause) {
        if (active) setError(cause instanceof Error ? cause.message : "Could not load requests.");
      } finally {
        if (active) setBusy(false);
      }
    }
    void checkSession();
    window.addEventListener("popstate", syncLanguage);
    return () => { active = false; window.removeEventListener("popstate", syncLanguage); };
  }, []);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    try {
      const response = await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
      const data = await response.json() as { error?: string };
      if (!response.ok) { setError(data.error ?? "Login failed."); return; }
      setPassword("");
      await load();
    } catch {
      setError(so ? "Gelitaanku ma shaqayn. Fadlan mar kale isku day." : "Sign in failed. Please try again.");
    }
  }

  async function update(id: string, status: RequestRow["status"]) {
    setError("");
    try {
      const response = await fetch("/api/admin", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status }) });
      const data = await response.json() as { error?: string };
      if (!response.ok) { setError(data.error ?? "Update failed."); return; }
      await load();
    } catch {
      setError(so ? "Xaaladda codsiga lama beddeli karin." : "Could not update the request status.");
    }
  }

  const statusName = (status: RequestRow["status"]) => so
    ? ({ pending: "Sugaya", confirmed: "La xaqiijiyay", declined: "La diiday" }[status])
    : ({ pending: "Pending", confirmed: "Confirmed", declined: "Declined" }[status]);
  const visibleError = so
    ? (/unauthorized|incorrect|invalid credentials/i.test(error) ? "Gelitaanka lama oggolaan. Fadlan hubi erayga sirta." : "Wax baa khaldamay. Fadlan mar kale isku day.")
    : error;

  return <main className="page-shell">
    <section className="admin-wrap">
      <div className="admin-intro"><span className="eyebrow"><ShieldCheck size={15} />{so ? "QALABKA SHAQAALAHA" : "STAFF WORKSPACE"}</span><h1>{so ? "Codsiyada booqashada" : "Viewing requests"}</h1><p>{so ? "Dib u eeg codsiyada cusub, kadibna xaqiiji ama diid. Shaqaalaha HOVA ayaa go'aanka kama dambaysta ah leh." : "Review new requests and update their status. A visit is not confirmed until staff approves it."}</p></div>
      {busy && !logged ? <div className="state-card" aria-live="polite">{so ? "Waa la hubinayaa gelitaanka…" : "Checking staff session…"}</div>
        : !logged ? <form className="login-card" onSubmit={login}><LockKeyhole size={23} /><h2>{so ? "Gelitaanka shaqaalaha" : "Staff sign in"}</h2><p>{so ? "Geli erayga sirta ee maamulka." : "Enter the configured staff password."}</p><label htmlFor="admin-password">{so ? "Erayga sirta" : "Admin password"}</label><input id="admin-password" type="password" autoComplete="current-password" required maxLength={300} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={so ? "Erayga sirta" : "Admin password"} /><button className="primary-button" type="submit">{so ? "Gal" : "Sign in"}</button>{visibleError && <p className="admin-error" role="alert">{visibleError}</p>}</form>
        : <section className="requests-box"><div className="request-heading"><div><h2>{so ? "Codsiyada" : "Requests"}</h2><p>{rows.length} {so ? "wadarta" : rows.length === 1 ? "request" : "requests"}</p></div><button type="button" className="refresh-button" onClick={() => void load()} disabled={busy}><RefreshCw size={14} />{busy ? (so ? "Waa la cusboonaysiinayaa…" : "Refreshing…") : (so ? "Cusboonaysii" : "Refresh")}</button></div>
          {visibleError && <p className="admin-error" role="alert">{visibleError}</p>}
          {!rows.length ? <div className="empty-requests"><ShieldCheck size={26} /><b>{so ? "Weli codsi booqasho ma jiro" : "No viewing requests yet"}</b><span>{so ? "Codsiyada waxay halkan ka muuqdaan marka macmiilku xaqiijiyo diristooda." : "Requests appear here only after a customer confirms submission."}</span></div>
            : <div className="request-list">{rows.map((row) => <article className="request-row" key={row.id}><div className="request-top"><div><span className={`request-status ${row.status}`}>{statusName(row.status)}</span><h3>{row.property_title}{row.property_neighbourhood ? ` · ${row.property_neighbourhood}` : ""}</h3></div><time dateTime={row.created_at}>{so ? "La helay:" : "Received:"} {formattedDate(row.created_at, language, true)}</time></div><div className="customer-details"><b>{row.customer_name}</b><a href={`tel:${row.phone}`}>{row.phone}</a><span>{so ? "Taariikhda la doorbiday:" : "Preferred visit:"} {formattedDate(row.preferred_date, language)}{row.preferred_time ? ` · ${row.preferred_time}` : ""}</span>{row.note && <p>{row.note}</p>}</div><div className="request-actions"><button type="button" onClick={() => void update(row.id, "confirmed")} disabled={row.status === "confirmed"}>{so ? "Xaqiiji booqashada" : "Confirm visit"}</button><button type="button" onClick={() => void update(row.id, "declined")} disabled={row.status === "declined"}>{so ? "Diid" : "Decline"}</button></div></article>)}</div>}
        </section>}
    </section>
  </main>;
}
