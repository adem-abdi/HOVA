"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CalendarCheck, X } from "lucide-react";
import { translateError, type Language } from "@/lib/dictionary";

type ViewingRequestFormProps = {
  propertyId: string;
  propertyTitle: string;
  listingType: "rent" | "sale";
  availableFrom: string;
  available: boolean;
  language: Language;
};

export function ViewingRequestForm({ propertyId, propertyTitle, listingType, availableFrom, available, language }: ViewingRequestFormProps) {
  const ids = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const idempotencyKey = useRef("");
  const [open, setOpen] = useState(false);
  const [review, setReview] = useState(false);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState(availableFrom);
  const [time, setTime] = useState("");
  const [note, setNote] = useState("");
  const so = language === "so";

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const close = () => { setOpen(false); setError(""); };
  const submit = async () => {
    setBusy(true);
    setError("");
    if (!idempotencyKey.current) idempotencyKey.current = crypto.randomUUID();
    try {
      const response = await fetch("/api/viewing-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ propertyId, customerName: name, phone, preferredDate: date, preferredTime: time, note, idempotencyKey: idempotencyKey.current }),
      });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error ?? (so ? "Codsiga lama diri karin." : "Could not submit the request."));
      setSent(true);
    } catch (cause) {
      setError(translateError(cause instanceof Error ? cause.message : "Could not submit the request.", language));
    } finally {
      setBusy(false);
    }
  };

  return <>
    <button className="primary-button" type="button" disabled={!available} onClick={() => { setReview(false); setSent(false); setError(""); setOpen(true); }}>
      <CalendarCheck size={17} />{listingType === "sale" ? (so ? "Codso booqasho iibsade" : "Request a buyer visit") : (so ? "Codso booqasho guri" : "Request a viewing")}
    </button>
    <dialog ref={dialogRef} className="viewing-dialog" aria-labelledby={`${ids}-title`} onCancel={(event) => { event.preventDefault(); close(); }} onClose={() => setOpen(false)}>
      <div className="viewing-dialog-top"><div><span className="eyebrow">{so ? "CODSI BOOQASHO" : "VIEWING REQUEST"}</span><h2 id={`${ids}-title`}>{sent ? (so ? "Codsiga waa la diray" : "Request sent") : review ? (so ? "Dib u eeg codsigaaga" : "Review your request") : (so ? "Qorshee booqashada" : "Plan a visit")}</h2></div><button className="icon-button" type="button" onClick={close} aria-label={so ? "Xir" : "Close"}><X size={19} /></button></div>
      <p className="viewing-property-title">{propertyTitle}</p>
      {sent ? <div className="viewing-success" role="status"><CalendarCheck size={24} /><p>{so ? "Codsigaaga waxa loo gudbiyey shaqaalaha HOVA si ay u xaqiijiyaan. Weli ma aha ballan la xaqiijiyey." : "Your request is with HOVA staff for review. This is not a confirmed appointment yet."}</p><button className="primary-button" type="button" onClick={close}>{so ? "Waan fahmay" : "Done"}</button></div>
        : !review ? <form className="viewing-form" onSubmit={(event) => { event.preventDefault(); setError(""); setReview(true); }}>
          <label htmlFor={`${ids}-name`}>{so ? "Magacaaga" : "Your name"}<input id={`${ids}-name`} required minLength={2} maxLength={100} autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} /></label>
          <label htmlFor={`${ids}-phone`}>{so ? "Lambarka telefoonka" : "Phone number"}<input id={`${ids}-phone`} type="tel" required minLength={7} maxLength={30} autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} /></label>
          <label htmlFor={`${ids}-date`}>{so ? "Taariikhda aad doorbidayso" : "Preferred date"}<input id={`${ids}-date`} type="date" required min={availableFrom} value={date} onChange={(event) => setDate(event.target.value)} /></label>
          <label htmlFor={`${ids}-time`}>{so ? "Waqtiga (ikhtiyaari)" : "Time (optional)"}<input id={`${ids}-time`} type="time" value={time} onChange={(event) => setTime(event.target.value)} /></label>
          <label className="viewing-note" htmlFor={`${ids}-note`}>{so ? "Faahfaahin dheeraad ah (ikhtiyaari)" : "Anything staff should know? (optional)"}<textarea id={`${ids}-note`} rows={3} maxLength={500} value={note} onChange={(event) => setNote(event.target.value)} /></label>
          <p className="privacy-note">{so ? "Xogta xiriirka waxa arki kara shaqaalaha HOVA oo keliya; AI-ga looma gudbinayo." : "Your contact details go to HOVA staff only and are never sent to the AI."}</p>
          {error && <p className="request-error" role="alert">{error}</p>}
          <button className="primary-button" type="submit">{so ? "Dib u eeg codsiga" : "Review request"}</button>
        </form>
        : <div className="viewing-review"><dl><div><dt>{so ? "Magaca" : "Name"}</dt><dd>{name}</dd></div><div><dt>{so ? "Telefoon" : "Phone"}</dt><dd>{phone}</dd></div><div><dt>{so ? "Taariikhda" : "Date"}</dt><dd>{date}</dd></div>{time && <div><dt>{so ? "Waqtiga" : "Time"}</dt><dd>{time}</dd></div>}{note && <div><dt>{so ? "Faahfaahin" : "Note"}</dt><dd>{note}</dd></div>}</dl><p className="privacy-note">{so ? "Markaad taabato Xaqiiji codsiga, waxa la diri doonaa codsi sugaya xaqiijinta shaqaalaha." : "Confirming will send a pending request for staff review; it will not confirm an appointment."}</p>{error && <p className="request-error" role="alert">{error}</p>}<div className="viewing-review-actions"><button className="secondary-button" type="button" onClick={() => setReview(false)} disabled={busy}>{so ? "Dib u sax" : "Edit details"}</button><button className="primary-button" type="button" disabled={busy} onClick={() => void submit()}>{busy ? (so ? "Waa la dirayaa…" : "Sending…") : (so ? "Xaqiiji codsiga" : "Confirm request")}</button></div></div>}
    </dialog>
  </>;
}
