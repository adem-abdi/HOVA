"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="page-shell page-state" role="alert">
    <span className="eyebrow">HOVA</span>
    <h1>Something went wrong</h1>
    <p>We couldn’t load this page. Please try again. · Boggan lama soo rari karin. Fadlan mar kale isku day.</p>
    <div className="page-state-actions"><button className="primary-button" type="button" onClick={() => reset()}>Try again · Mar kale isku day</button><Link className="secondary-button" href="/">Home · Hoy</Link></div>
  </main>;
}
