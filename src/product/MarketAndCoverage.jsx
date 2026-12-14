import { useEffect, useState } from "react";
import { coverage, marketMatches } from "../services/productService";
import { formatDate } from "../utils/date";

function RegistrationResults({ recordId }) {
  const [rows, setRows] = useState(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    marketMatches(recordId, controller.signal)
      .then((matches) => {
        if (!controller.signal.aborted) setRows(matches);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [recordId, attempt]);

  if (failed) {
    return <p>Registration evidence is temporarily unavailable.{" "}
      <button type="button" className="reset-button" onClick={() => {
        setFailed(false);
        setAttempt((current) => current + 1);
      }}>Try again</button>
    </p>;
  }
  if (rows === null) return <p>Loading verified registration links…</p>;
  if (rows.length === 0) {
    return <p>No verified registration links are on file for this notice. Registration status in other markets is unknown here.</p>;
  }

  return (
    <>
      <p>These records verify product registration. Local regulatory actions, distribution and affected lots require separate evidence.</p>
      <ul className="registration-list">
        {rows.map((row) => {
          const fields = [
            ["Brand", row.brand],
            ["Licence holder", row.licence_holder],
            ["Manufacturer", row.manufacturer],
            ["Strength", row.strength],
            ["Dosage form", row.dosage_form],
            ["Registry checked", row.checked_on && formatDate(row.checked_on)],
            ["Match confirmed", row.confirmed_at && formatDate(row.confirmed_at)],
          ].filter(([, value]) => value);

          return (
            <li key={`${row.country}:${row.registration_number}`}>
              <h4>{row.country}</h4>
              <dl>{fields.map(([label, value]) => (
                <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
              ))}</dl>
              <a href={row.registry_url} target="_blank" rel="noreferrer">
                Registry entry {row.registration_number}
              </a>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export function MarketMatches({ recordId }) {
  const [open, setOpen] = useState(false);
  return (
    <details className="notice-pack-details" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>Registrations in other markets</summary>
      {open && (
        <div className="product-match-panel" aria-live="polite">
          <RegistrationResults key={recordId} recordId={recordId} />
        </div>
      )}
    </details>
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
