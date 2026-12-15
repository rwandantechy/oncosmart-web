import { useCallback, useState } from "react";
import Icon from "../../components/Icon";
import ErrorBanner from "../../components/ui/ErrorBanner";
import useAsyncData from "../../hooks/useAsyncData";
import useCountryCatalog from "../../hooks/useCountryCatalog";
import {
  confirmMarketRegistration,
  marketMatches,
  marketResources,
  saveMarketRegistration,
} from "../../services/productService";
import { formatDate } from "../../utils/date";

const IDENTITY_FIELDS = [
  ["brand", "Local brand", 160, true],
  ["licence_holder", "Licence holder", 160, true],
  ["manufacturer", "Manufacturer", 160, true],
  ["strength", "Strength", 250, false],
  ["dosage_form", "Dosage form", 250, false],
];

function RegistrationForm({ recordId, onSaved }) {
  const [countryCode, setCountryCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const countries = useCountryCatalog();
  const { data: resources } = useAsyncData(marketResources);
  const country = countries.find(({ code }) => code === countryCode)?.name;
  const market = resources?.markets?.find(({ code }) => code === countryCode);

  async function submit(event) {
    event.preventDefault();
    if (!country || busy) return;
    const values = new FormData(event.currentTarget);
    const value = (key) => String(values.get(key) || "").trim();
    const identity = Object.fromEntries(IDENTITY_FIELDS.map(([key]) => [key, value(key)]));
    setBusy(true);
    setError("");
    let registrationSaved = false;
    try {
      const { id } = await saveMarketRegistration({
        ...identity,
        country,
        registration_number: value("registration_number"),
        registry_url: value("registry_url"),
        checked_on: value("checked_on"),
      });
      registrationSaved = true;
      await confirmMarketRegistration(recordId, {
        ...identity,
        registration_id: id,
        evidence_url: value("evidence_url") || value("registry_url"),
        review_notes: value("review_notes"),
        evidence_confirmed: values.has("evidence_confirmed"),
      });
      onSaved();
    } catch (failure) {
      setError(registrationSaved
        ? `The registration is on file, but the link was not confirmed. ${failure.message}`
        : failure.message || "The registration could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <fieldset className="cm-form cm-registration-form" disabled={busy}>
        <legend className="sr-only">Official registry details</legend>
        <label>
          Market
          <select required value={countryCode} onChange={(event) => setCountryCode(event.target.value)}>
            <option value="">Choose a country or territory</option>
            {countries.map(({ code, name }) => <option key={code} value={code}>{name}</option>)}
          </select>
        </label>
        {country && resources && (
          <div className="cm-form-wide">
            <ul className="cm-plain-list">
              {(market?.links || []).map(({ label, url }) => (
                <li key={url}><a href={url} target="_blank" rel="noreferrer">{label}</a></li>
              ))}
              {resources.directory_url && (
                <li><a href={resources.directory_url} target="_blank" rel="noreferrer">WHO national authority contacts</a></li>
              )}
            </ul>
          </div>
        )}
        <label>Registration number<input name="registration_number" required maxLength={160} /></label>
        {IDENTITY_FIELDS.map(([key, label, maxLength, required]) => (
          <label key={key}>{label}<input name={key} maxLength={maxLength} required={required} /></label>
        ))}
        <label className="cm-form-wide">Official registry entry URL<input name="registry_url" type="url" required /></label>
        <label>Date registry checked<input name="checked_on" type="date" required /></label>
        <label className="cm-form-wide">Additional matching evidence URL (optional)<input name="evidence_url" type="url" /></label>
        <label className="cm-form-wide">
          How did you verify the match?
          <textarea name="review_notes" rows={3} required maxLength={1800} />
        </label>
        <label className="cm-form-wide cm-registration-check">
          <input name="evidence_confirmed" type="checkbox" required />
          I checked the registry entry and evidence linking this product to the notice.
        </label>
        <div className="cm-form-wide cm-form-actions">
          <button type="submit" className="review-btn review-btn-approve">
            {busy ? "Saving…" : "Save and publish registration link"}
          </button>
        </div>
        <div className="cm-form-wide"><ErrorBanner message={error} /></div>
      </fieldset>
    </form>
  );
}

export default function RegistrationPanel({ recordId }) {
  const [formOpen, setFormOpen] = useState(false);
  const [version, setVersion] = useState(0);
  const load = useCallback(() => marketMatches(recordId), [recordId, version]);
  const { data, loading, error } = useAsyncData(load);

  return (
    <section className="cm-panel cm-registration-panel" aria-labelledby="cm-registration-heading">
      <div className="cm-panel-heading">
        <span className="cm-panel-icon"><Icon name="markets" /></span>
        <div>
          <h3 id="cm-registration-heading">Market registrations</h3>
          <p className="cm-muted">Check an official registry, then link the verified product to this notice.</p>
        </div>
      </div>
      {loading && <p role="status" className="cm-muted">Checking registrations on file…</p>}
      <ErrorBanner message={error} />
      {!loading && !error && !data?.length && <p className="cm-registration-empty">No verified registrations are on file for this notice.</p>}
      {Boolean(data?.length) && (
        <ul className="public-evidence-list">
          {data.map((entry) => (
            <li key={`${entry.country}:${entry.registration_number}`}>
              <strong>{entry.country}</strong>
              <a href={entry.registry_url} target="_blank" rel="noreferrer">
                {entry.brand} · {entry.registration_number}
              </a>
              {entry.checked_on && <small>Registry checked {formatDate(entry.checked_on)}</small>}
            </li>
          ))}
        </ul>
      )}
      {version > 0 && <p role="status" className="cm-decided">Registration link confirmed. Check the list above for the public entry.</p>}
      <details open={formOpen} onToggle={(event) => setFormOpen(event.currentTarget.open)}
        className="cm-registration-disclosure cm-registration-add">
        <summary>Add verified registration</summary>
        {formOpen && <RegistrationForm recordId={recordId} onSaved={() => {
          setFormOpen(false);
          setVersion((current) => current + 1);
        }} />}
      </details>
    </section>
  );
}
