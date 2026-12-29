import Link from "next/link";

export default function NotFound() {
  return <main className="page-shell page-state">
    <span className="eyebrow">404 · HOVA</span>
    <h1>We couldn’t find that page</h1>
    <p>The page may have moved or the listing is no longer available. · Boggan lama helin ama liisku hadda lama heli karo.</p>
    <div className="page-state-actions"><Link className="primary-button" href="/">Back to HOVA · Ku noqo HOVA</Link><Link className="secondary-button" href="/properties">Browse places · Eeg guryaha</Link></div>
  </main>;
}
