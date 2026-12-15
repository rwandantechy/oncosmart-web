import { useCallback, useEffect, useState } from "react";
import { coverage, marketMatches } from "../services/productService";
import { formatDate } from "../utils/date";
import RegistryLookup from "./RegistryLookup";

function DisclosureData({ load, loadingText, errorText, children }) {
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal).then((rows) => {
      if (!controller.signal.aborted) setResult(Array.isArray(rows) ? { rows } : { failed: true });
    }).catch(() => {
      if (!controller.signal.aborted) setResult({ failed: true });
    });
    return () => controller.abort();
  }, [load, attempt]);

  if (result?.failed) return (
    <div className="public-disclosure-message">
      <p role="alert">{errorText}</p>
      <button type="button" className="secondary-button" onClick={() => {
        setResult(null);
        setAttempt((current) => current + 1);
      }}>Try again</button>
    </div>
  );
  return result ? children(result.rows) : <p role="status">{loadingText}</p>;
}

export function MarketMatches({ recordId, productName }) {
  const [open, setOpen] = useState(false);
  const load = useCallback((signal) => marketMatches(recordId, signal), [recordId]);
  return (
    <details className="notice-pack-details" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>Check market registrations</summary>
      {open && (
        <div className="public-disclosure-message">
          <RegistryLookup key={recordId} productName={productName} />
          <h4>Verified matches for this notice</h4>
          <DisclosureData key={recordId} load={load} loadingText="Looking up verified registrations…"
            errorText="Registration evidence is temporarily unavailable.">
            {(rows) => rows.length ? (
              <>
                <p>These entries show registration. Distribution, local regulatory action, and affected lots require separate evidence.</p>
                <ul className="public-evidence-list">
                  {rows.map((row) => (
                    <li key={`${row.country}:${row.registration_number}`}>
                      <strong>{row.country}</strong>
                      <a href={row.registry_url} target="_blank" rel="noreferrer">
                        {row.brand} · {row.registration_number}
                      </a>
                      {row.licence_holder && <small>Licence holder {row.licence_holder}</small>}
                      {row.manufacturer && <small>Manufacturer {row.manufacturer}</small>}
                      {row.strength && <small>Strength {row.strength}</small>}
                      {row.dosage_form && <small>Dosage form {row.dosage_form}</small>}
                      {row.checked_on && <small>Registry checked {formatDate(row.checked_on)}</small>}
                      {row.confirmed_at && <small>Match confirmed {formatDate(row.confirmed_at)}</small>}
                    </li>
                  ))}
                </ul>
              </>
            ) : <p>No verified matches are on file for this notice.</p>}
          </DisclosureData>
        </div>
      )}
    </details>
  );
}

export function SourceCoverage() {
  const [open, setOpen] = useState(false);
  return (
    <details className="card product-coverage" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>Sources and dates covered</summary>
      {open && (
        <DisclosureData load={coverage} loadingText="Loading source coverage…"
          errorText="Source coverage is temporarily unavailable.">
          {(rows) => rows.length ? (
            <ul className="public-evidence-list">
              {rows.map((source) => (
                <li key={source.id}>
                  <strong>{source.name}</strong>
                  <small>{source.published_count} published</small>
                  {source.latest_publication && <small>Latest notice {formatDate(source.latest_publication)}</small>}
                  {source.last_success_at && <small>Last collected {formatDate(source.last_success_at)}</small>}
                  {source.last_result === "failed" && <small>Latest collection failed</small>}
                </li>
              ))}
            </ul>
          ) : <p>Source coverage is unavailable.</p>}
        </DisclosureData>
      )}
    </details>
  );
}
