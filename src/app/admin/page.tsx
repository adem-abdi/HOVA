"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, LockKeyhole, RefreshCw, ShieldCheck } from "lucide-react";

type RequestRow = { id: string; property_id: string; customer_name: string; phone: string; preferred_date: string; preferred_time: string; note: string; status: "pending" | "confirmed" | "declined"; created_at: string };

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [logged, setLogged] = useState(false);
  const [rows, setRows] = useState<RequestRow[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);

  async function load() {
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/admin", { cache: "no-store" });
      if (response.status === 401) { setLogged(false); return; }
      const data = await response.json() as { requests?: RequestRow[]; error?: string };
      if (!response.ok) throw new Error(data.error);
      setRows(data.requests ?? []); setLogged(true);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load requests."); }
    finally { setBusy(false); }
  }

  useEffect(() => {
    let active = true;
    async function checkSession() {
      try {
        const response = await fetch("/api/admin", { cache: "no-store" });
        if (!active) return;
        if (response.status === 401) { setLogged(false); return; }
        const data = await response.json() as { requests?: RequestRow[]; error?: string };
        if (!response.ok) throw new Error(data.error);
        setRows(data.requests ?? []); setLogged(true);
      } catch (e) { if (active) setError(e instanceof Error ? e.message : "Could not load requests."); }
      finally { if (active) setBusy(false); }
    }
    void checkSession();
    return () => { active = false; };
  }, []);

  async function login(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError("");
    const response = await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
    const data = await response.json() as { error?: string };
    if (!response.ok) { setError(data.error ?? "Login failed."); return; }
    setPassword(""); await load();
  }
  async function update(id: string, status: RequestRow["status"]) {
    setError("");
    const response = await fetch("/api/admin", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status }) });
    const data = await response.json() as { error?: string };
    if (!response.ok) { setError(data.error ?? "Update failed."); return; }
    await load();
  }

  return <main className="page-shell"><header className="topbar"><Link className="brand" href="/"><span className="brand-mark">H</span>HOVA</Link><Link href="/" className="back-link"><ArrowLeft size={15}/> Back to search</Link><span className="city-pill">Staff dashboard</span></header>
    <section className="admin-wrap"><div className="admin-intro"><span className="eyebrow"><ShieldCheck size={15}/> INTERNAL TOOL</span><h1>Viewing requests</h1><p>Review new requests and update their status. A viewing is not confirmed until staff confirms it.</p></div>
      {!logged ? <form className="login-card" onSubmit={login}><LockKeyhole size={23}/><h2>Staff sign in</h2><p>Enter the admin password configured in <code>.env.local</code>.</p><input type="password" autoComplete="current-password" required maxLength={300} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Admin password"/><button className="primary-button">Sign in</button>{error && <p className="admin-error">{error}</p>}</form> : <section className="requests-box"><div className="request-heading"><div><h2>Requests</h2><p>{rows.length} total</p></div><button className="refresh-button" onClick={() => void load()} disabled={busy}><RefreshCw size={14}/> Refresh</button></div>{error && <p className="admin-error">{error}</p>}{!rows.length ? <div className="empty-requests"><ShieldCheck size={26}/><b>No viewing requests yet</b><span>Requests appear here only after a customer confirms a viewing.</span></div> : <div className="request-list">{rows.map((row) => <article className="request-row" key={row.id}><div className="request-top"><div><span className={`request-status ${row.status}`}>{row.status}</span><h3>{row.property_id}</h3></div><time>{new Date(row.created_at).toLocaleString()}</time></div><div className="customer-details"><b>{row.customer_name}</b><a href={`tel:${row.phone}`}>{row.phone}</a><span>Preferred: {row.preferred_date}{row.preferred_time ? ` · ${row.preferred_time}` : ""}</span>{row.note && <p>{row.note}</p>}<small>Reference: {row.id}</small></div><div className="request-actions"><button onClick={() => void update(row.id, "confirmed")} disabled={row.status === "confirmed"}>Confirm viewing</button><button onClick={() => void update(row.id, "declined")} disabled={row.status === "declined"}>Decline</button></div></article>)}</div>}</section>}
    </section><footer><Link className="brand" href="/"><span className="brand-mark">H</span>HOVA</Link><span>Internal staff dashboard</span></footer>
  </main>;
}
