export default function Loading() {
  return <main className="page-shell page-state" aria-busy="true" aria-live="polite">
    <div className="loading-skeleton" role="status" aria-label="Loading HOVA"><span className="sr-only">Loading HOVA…</span></div>
    <p>We’re loading HOVA… · HOVA ayaa la soo rarayaa…</p>
  </main>;
}
