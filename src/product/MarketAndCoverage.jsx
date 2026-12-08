import { useEffect, useState } from "react";
import { coverage, marketMatches } from "../services/productService";
import { formatDate } from "../utils/date";

export function MarketMatches({ recordId }) {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!open) return undefined;
    const controller = new AbortController();
    marketMatches(recordId, controller.signal).then(setRows).catch((failure) => {
      if (failure.name !== "AbortError") setError(failure.message);
    });
    return () => controller.abort();
  }, [recordId, open, attempt]);

  return (
    <div>
      <button type="button" className="secondary-button" aria-expanded={open} onClick={() => setOpen(!open)}>
        Check market registrations
      </button>
      {open && (
        <div className="product-stack product-match-panel" aria-live="polite">
          {error ? <p>{error} <button type="button" className="reset-button" onClick={() => { setError(""); setAttempt(attempt + 1); }}>Try again</button></p>
            : rows === null ? <p>Checking verified registrations…</p>
            : rows.length === 0 ? <p>No verified cross-market registrations are on file for this notice.</p>
            : <ul>{rows.map((row) => <li key={`${row.country}-${row.registration_number}`}>
              <strong>{row.message}</strong><br />
              <a href={row.registry_url} target="_blank" rel="noreferrer">{row.brand} · {row.registration_number}</a>
              {" · Checked "}{formatDate(row.checked_on)}
            </li>)}</ul>}
        </div>
      )}
    </div>
  );
}

export function SourceCoverage() {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const controller = new AbortController();
    setFailed(false);
    coverage(controller.signal).then(setRows).catch((failure) => {
      if (failure.name !== "AbortError") setFailed(true);
    });
    return () => controller.abort();
  }, [open]);

  return (
    <details className="card product-coverage" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>Sources and dates covered</summary>
      <p>An empty search means there is no matching notice in this collection. Check the regulator for current information about a specific product.</p>
      {failed ? <p role="status">Coverage is temporarily unavailable. Close and reopen this panel to retry.</p>
        : !rows ? <p role="status">Loading source coverage…</p>
        : <ul>{rows.map((source) => (
          <li key={source.id}>
            <strong>{source.name}</strong> · {source.published_count} published
            {source.latest_publication ? ` · Latest notice ${formatDate(source.latest_publication)}` : ""}
            {source.last_success_at ? ` · Last collected ${formatDate(source.last_success_at)}` : " · Collection date pending"}
            {source.last_result === "failed" ? " · Latest collection failed" : ""}
          </li>
        ))}</ul>}
    </details>
  );
}
