import { useCallback, useEffect, useRef, useState } from "react";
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
import RegistrationLookup from "./RegistrationLookup";

const ANMAT_REGISTRY = "https://servicios.pami.org.ar/vademecum/views/consultaPublica/listado.zul";

const IDENTITY_FIELDS = [
  ["brand", "Local brand", 160, true],
  ["licence_holder", "Licence holder", 160, true],
  ["manufacturer", "Manufacturer", 160, true],
  ["strength", "Strength", 250, false],
  ["dosage_form", "Dosage form", 250, false],
];

function RegistrationForm({ recordId, country, draft, onSaved, onBack }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const heading = useRef(null);
  const { fields, savedId, source } = draft;
  useEffect(() => heading.current?.focus(), []);

  async function submit(event) {
    event.preventDefault();
    if (!country || busy) return;
    const values = new FormData(event.currentTarget);
    const value = (key) => String(values.get(key) || "").trim();
    const identity = Object.fromEntries(
      IDENTITY_FIELDS.map(([key]) => [key, savedId ? fields[key] || "" : value(key)]),
    );
    const registryUrl = savedId ? fields.registry_url : value("registry_url");
    setBusy(true);
    setError("");
    let id = savedId;
    try {
      if (!id) {
        ({ id } = await saveMarketRegistration({
          ...identity,
          country,
          registration_number: value("registration_number"),
          registry_url: registryUrl,
          checked_on: value("checked_on"),
        }));
      }
      await confirmMarketRegistration(recordId, {
        ...identity,
        registration_id: id,
        evidence_url: value("evidence_url") || registryUrl,
        review_notes: value("review_notes"),
        evidence_confirmed: values.has("evidence_confirmed"),
      });
      onSaved();
    } catch (failure) {
      setError(id
        ? `The registration is on file, but the link was not confirmed. ${failure.message}`
        : failure.message || "The registration could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="cm-registration-draft" onSubmit={submit}>
      <h4 ref={heading} tabIndex={-1}>{savedId ? "Reuse a saved registration" : "Registry details"}</h4>
      <fieldset className="cm-form cm-registration-form" disabled={busy}>
        <legend className="sr-only">Official registry details</legend>
        {savedId ? (
          <div className="cm-form-wide cm-reused-registration">
            <a href={fields.registry_url} target="_blank" rel="noreferrer">{fields.brand} · {fields.registration_number}</a>
            <p className="cm-muted">{[fields.strength, fields.dosage_form].filter(Boolean).join(" · ")}</p>
            <dl>
              <div><dt>Licence holder</dt><dd>{fields.licence_holder}</dd></div>
              <div><dt>Manufacturer</dt><dd>{fields.manufacturer}</dd></div>
              {fields.checked_on && <div><dt>Previous registry check</dt><dd>{formatDate(fields.checked_on)}</dd></div>}
            </dl>
          </div>
        ) : (
          <>
            {source && (
              <p className="cm-form-wide cm-muted">
                Prefilled from <a href={fields.registry_url} target="_blank" rel="noreferrer">{source}</a>.
                Review the copied details and complete the required fields.
                {source === "Drugs@FDA" && " Enter the identifier for the exact product you verified."}
              </p>
            )}
            <label>Registration number<input name="registration_number" defaultValue={fields.registration_number} required maxLength={160} /></label>
            {IDENTITY_FIELDS.map(([key, label, maxLength, required]) => (
              <label key={key}>{label}<input name={key} defaultValue={fields[key]} maxLength={maxLength} required={required} /></label>
            ))}
            <label className="cm-form-wide">Official registry entry URL<input name="registry_url" defaultValue={fields.registry_url} type="url" required /></label>
            <label>Date registry checked<input name="checked_on" type="date" required /></label>
          </>
        )}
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
          <button type="button" className="cm-link-button" onClick={onBack}>Choose a different entry</button>
        </div>
        <div className="cm-form-wide"><ErrorBanner message={error} /></div>
      </fieldset>
    </form>
  );
}

function RegistrationWorkflow({ recordId, productName, onSaved }) {
  const [countryCode, setCountryCode] = useState("");
  const [draft, setDraft] = useState(null);
  const countries = useCountryCatalog();
  const { data: resources } = useAsyncData(marketResources);
  const country = countries.find(({ code }) => code === countryCode)?.name;
  const market = resources?.markets?.find(({ code }) => code === countryCode);

  return (
    <div className="cm-registration-workflow">
      <div hidden={Boolean(draft)}>
        <div className="cm-form">
          <label>
            Market
            <select value={countryCode} onChange={(event) => setCountryCode(event.target.value)}>
              <option value="">Choose a country or territory</option>
              {countries.map(({ code, name }) => <option key={code} value={code}>{name}</option>)}
            </select>
          </label>
        </div>
        {country && (
          <RegistrationLookup key={countryCode} country={country} countryCode={countryCode}
            productName={productName} onUse={setDraft} onManual={() => setDraft({ fields: {} })}>
            {countryCode === "AR" && <a href={ANMAT_REGISTRY} target="_blank" rel="noreferrer">Search Argentina’s official registry</a>}
            {(market?.links || []).map(({ label, url }) => (
              <a key={url} href={url} target="_blank" rel="noreferrer">{label}</a>
            ))}
            {resources?.directory_url && !market?.links?.length && countryCode !== "AR" && (
              <a href={resources.directory_url} target="_blank" rel="noreferrer">WHO national authority contacts</a>
            )}
          </RegistrationLookup>
        )}
      </div>
      {draft && (
        <>
          <p className="cm-muted">Market · {country}</p>
          <RegistrationForm recordId={recordId} country={country} draft={draft}
            onSaved={onSaved} onBack={() => setDraft(null)} />
        </>
      )}
    </div>
  );
}

export default function RegistrationPanel({ recordId, productName }) {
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
        <summary>Find a registration</summary>
        {formOpen && <RegistrationWorkflow recordId={recordId} productName={productName} onSaved={() => {
          setFormOpen(false);
          setVersion((current) => current + 1);
        }} />}
      </details>
    </section>
  );
}
