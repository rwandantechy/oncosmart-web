import { useEffect, useRef, useState } from "react";
import ErrorBanner from "../../components/ui/ErrorBanner";
import { searchSavedRegistrations } from "../../services/productService";
import { registrationDraft, searchRegistry } from "../../services/registryLookup";

const REGISTRIES = { CA: "Health Canada", US: "Drugs@FDA" };

export default function RegistrationLookup({ country, countryCode, productName, onUse, onManual, children }) {
  const [search, setSearch] = useState(null);
  const [busy, setBusy] = useState("");
  const pending = useRef(null);
  const registry = REGISTRIES[countryCode];
  useEffect(() => () => pending.current?.abort(), []);

  async function find(event) {
    event.preventDefault();
    if (busy) return;
    const query = String(new FormData(event.currentTarget).get("query")).trim();
    if (query.length < 2) {
      setSearch({ errors: ["Enter at least two characters."] });
      return;
    }
    const controller = new AbortController();
    pending.current = controller;
    setSearch(null);
    setBusy("search");
    const { signal } = controller;
    const [saved, official] = await Promise.allSettled([
      searchSavedRegistrations(country, query, signal),
      registry ? Promise.resolve().then(() => searchRegistry(countryCode, query, signal)) : [],
    ]);
    if (signal.aborted) return;
    setSearch({
      saved: saved.value || [],
      official: official.value || [],
      errors: [
        saved.status === "rejected" && "Saved registrations could not be searched.",
        official.status === "rejected" && (official.reason.message || `Could not search ${registry}.`),
      ].filter(Boolean),
    });
    setBusy("");
  }

  async function useOfficial(entry) {
    const controller = new AbortController();
    pending.current = controller;
    setBusy(entry.id);
    const fields = await registrationDraft(countryCode, entry, controller.signal);
    if (controller.signal.aborted) return;
    setBusy("");
    onUse({ fields, source: registry });
  }

  const saved = search?.saved || [];
  const official = search?.official || [];
  return (
    <div className="cm-registration-lookup">
      <form className="cm-search cm-registration-search" onSubmit={find}>
        <label>
          Product name or registration number
          <input name="query" defaultValue={productName?.slice(0, 160)} maxLength={160} required />
        </label>
        <button type="submit" className="review-btn review-btn-approve" disabled={Boolean(busy)}>
          {busy === "search" ? "Searching…" : "Search registrations"}
        </button>
      </form>
      <p className="cm-muted">{registry ? `Searches saved registrations and ${registry}.` : "Searches saved registrations for this market."}</p>
      {search?.errors.map((message) => <ErrorBanner key={message} message={message} />)}
      {search && !search.errors.length && !saved.length && !official.length && (
        <p role="status" className="cm-muted">No registrations found. Try a local brand name or registration number.</p>
      )}
      {Boolean(saved.length) && (
        <div className="cm-registration-results">
          <h4>Saved registrations</h4>
          <ul className="cm-plain-list">
            {saved.map((entry) => (
              <li key={entry.id}>
                <div>
                  <a href={entry.registry_url} target="_blank" rel="noreferrer">{entry.brand} · {entry.registration_number}</a>
                  <small>{[entry.strength, entry.dosage_form, entry.licence_holder].filter(Boolean).join(" · ")}</small>
                </div>
                <button type="button" className="review-btn" disabled={Boolean(busy)}
                  onClick={() => onUse({ fields: entry, savedId: entry.id })}>Reuse registration</button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {Boolean(official.length) && (
        <div className="cm-registration-results">
          <h4>{registry} results</h4>
          <ul className="cm-plain-list">
            {official.map((entry) => (
              <li key={entry.id}>
                <div>
                  <a href={entry.url} target="_blank" rel="noreferrer">{entry.name} · {entry.identifier}</a>
                  <small>{entry.details}</small>
                </div>
                <button type="button" className="review-btn" disabled={Boolean(busy)} onClick={() => useOfficial(entry)}>
                  {busy === entry.id ? "Reading entry…" : "Prefill from entry"}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="cm-registration-tools">
        {children}
        <button type="button" className="cm-link-button" disabled={Boolean(busy)} onClick={onManual}>Enter registry details manually</button>
      </div>
    </div>
  );
}
