import { useEffect, useRef, useState } from "react";
import Icon from "../components/Icon";
import SiteFooter from "../components/layout/SiteFooter";
import SiteHeader from "../components/layout/SiteHeader";
import { MAIN_CONTENT_ID } from "../content/states";
import useCountryCatalog from "../hooks/useCountryCatalog";
import { downloadMedWatchForm, saveReporter, submitConcern } from "../services/productService";
import { saveFile } from "../utils/download";

const preferences = {
  flag_follow_up: "Contact me about this flag",
  product_alerts: "Send me product alerts",
  survey_invites: "Invite me to surveys",
};
const maxPhoto = 1024 * 1024;
const imageTypes = ["image/jpeg", "image/png", "image/webp"];

function serialisePhoto(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("A selected photo could not be opened."));
    reader.onload = () => resolve({ mime_type: file.type, data: reader.result.split(",")[1] });
    reader.readAsDataURL(file);
  });
}

function Field({ label, name, required = false, maxLength = 160, ...props }) {
  return <label>{label}<input name={name} required={required} maxLength={maxLength} {...props} /></label>;
}

function OptionalProfile({ saved, country }) {
  const [choices, setChoices] = useState({});
  const [profileState, setProfileState] = useState("");
  const [pending, setPending] = useState(false);
  const needsEmail = Object.values(choices).some(Boolean);

  async function register(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    setPending(true);
    setProfileState("");
    try {
      await saveReporter(saved.reference, {
        receipt: saved.receipt,
        profession: values.get("profession"),
        country: values.get("country"),
        practice_setting: values.get("practice_setting"),
        email: values.get("email") || null,
        ...choices,
      });
      setProfileState("saved");
    } catch (error) {
      setProfileState(error.message);
    } finally {
      setPending(false);
    }
  }

  if (profileState === "saved") return <p role="status">Your profile and contact choices were saved.</p>;

  return (
    <details className="card concern-profile">
      <summary>Add a professional profile (optional) <Icon name="chevronDown" /></summary>
      <form className="product-form" onSubmit={register}>
        <div className="product-fields">
          <Field label="Profession" name="profession" required />
          <Field label="Country" name="country" defaultValue={country} required />
          <Field label="Practice setting" name="practice_setting" required />
        </div>
        <fieldset>
          <legend>Contact preferences</legend>
          {Object.entries(preferences).map(([key, label]) => (
            <label className="product-check" key={key}>
              <input type="checkbox" checked={Boolean(choices[key])} onChange={(event) => setChoices({ ...choices, [key]: event.target.checked })} />
              {label}
            </label>
          ))}
        </fieldset>
        {needsEmail && <Field label="Your email" name="email" type="email" maxLength={254} required />}
        {profileState && <p role="alert">{profileState}</p>}
        <div><button className="secondary-button" disabled={pending}>Save profile</button></div>
      </form>
    </details>
  );
}

function Handoff({ saved, country, onStartOver }) {
  const [copyStatus, setCopyStatus] = useState("");
  const [preparing, setPreparing] = useState(false);
  const [formError, setFormError] = useState("");
  const summary = useRef(null);
  const heading = useRef(null);
  useEffect(() => { heading.current?.focus(); }, []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(saved.handoff.summary);
      setCopyStatus("Product details copied.");
    } catch {
      summary.current?.focus();
      summary.current?.select();
      setCopyStatus("Copy the selected text using your device’s copy command.");
    }
  }
  async function downloadForm() {
    setPreparing(true);
    setFormError("");
    try {
      const { blob, filename } = await downloadMedWatchForm(saved.reference, saved.receipt);
      if (blob.type !== "application/pdf") throw new Error("The server did not return a PDF.");
      saveFile(blob, filename || "FDA-Form-3500.pdf");
    } catch (error) {
      setFormError(error.message || "The MedWatch form could not be prepared.");
    } finally {
      setPreparing(false);
    }
  }

  return (
    <>
      <section className="card product-stack concern-handoff" aria-labelledby="flag-saved">
        <div className="concern-receipt">
          <Icon name="check" />
          <div>
            <h2 id="flag-saved" ref={heading} tabIndex={-1}>Concern saved for private review</h2>
            <p>Reference <strong>{saved.reference}</strong></p>
          </div>
        </div>
        <p>To file an official report, submit the details to the reporting service below.</p>
        {saved.handoff.prefilled_form && (
          <>
            <p>U.S. health professionals can download FDA Form 3500 with the product details filled in. Open the PDF in Adobe Acrobat Reader, review and complete it, then follow the FDA submission instructions on the form.</p>
            <div><button type="button" className="secondary-button" onClick={downloadForm} disabled={preparing}>
              {preparing ? "Preparing MedWatch form…" : "Download prefilled MedWatch form"}
            </button></div>
            {formError && <p role="alert">{formError}</p>}
          </>
        )}
        <p>For online filing, copy the product details and enter them in the official reporting service.</p>
        <label>Product summary<textarea ref={summary} readOnly value={saved.handoff.summary} rows={5} /></label>
        <div className="concern-actions">
          {saved.handoff.url
            ? <a className="search-button" href={saved.handoff.url} target="_blank" rel="noreferrer">Open {saved.handoff.label}<Icon name="external" /></a>
            : <a className="search-button" href={saved.handoff.directory_url} target="_blank" rel="noreferrer">Find a national medicines authority<Icon name="external" /></a>}
          <button type="button" className="secondary-button" onClick={copy}>Copy product details</button>
        </div>
        {copyStatus && <p role="status">{copyStatus}</p>}
      </section>
      <OptionalProfile saved={saved} country={country} />
      <div><button type="button" className="secondary-button" onClick={onStartOver}>Flag another product</button></div>
    </>
  );
}

export default function ConcernPage() {
  const countries = useCountryCatalog();
  const requestId = useRef(null);
  const pageHeading = useRef(null);
  const errorMessage = useRef(null);
  const [saved, setSaved] = useState(null);
  const [country, setCountry] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  useEffect(() => { if (error) errorMessage.current?.focus(); }, [error]);

  async function submit(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const files = values.getAll("photos").filter((file) => file.size);
    setError("");
    if (files.length > 2 || files.some((file) => file.size > maxPhoto || !imageTypes.includes(file.type))) {
      setError("Choose up to two JPG, PNG or WebP photos, each 1 MB or smaller.");
      return;
    }
    setPending(true);
    try {
      requestId.current ||= crypto.randomUUID();
      const enteredCountry = values.get("country").trim();
      const response = await submitConcern({
        request_id: requestId.current,
        product_name: values.get("product_name"),
        country: enteredCountry,
        batch: values.get("batch"),
        expiry: values.get("expiry"),
        source: values.get("source"),
        observation: values.get("observation"),
        photos: await Promise.all(files.map(serialisePhoto)),
        product_only_confirmed: values.has("confirmed"),
      });
      setCountry(enteredCountry);
      setSaved(response);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setPending(false);
    }
  }

  function restart() {
    requestId.current = null;
    setSaved(null);
    pageHeading.current?.focus();
  }

  return (
    <>
      <SiteHeader />
      <main id={MAIN_CONTENT_ID} tabIndex={-1} className="container product-page product-stack concern-page">
        <header className="concern-heading">
          <h1 ref={pageHeading} tabIndex={-1}>Flag a product concern</h1>
          {!saved && <p className="concern-intro">Send a private product concern to EveryDoseMatters. You can continue to the official reporting service after saving. No account is needed.</p>}
        </header>
        {saved ? <Handoff saved={saved} country={country} onStartOver={restart} /> : (
          <div className="concern-layout">
            <aside className="concern-guide" aria-label="Before you start">
              <h2>Before you start</h2>
              <ul>
                <li>Keep the pack nearby for the product name, lot number, and expiry.</li>
                <li>Photos should show only the product or packaging. Leave out patient information.</li>
              </ul>
            </aside>
            <form className="card product-form concern-form" onSubmit={submit} aria-busy={pending}>
              <fieldset disabled={pending}>
                <legend>Product and pack</legend>
                <div className="product-fields">
                  <Field label="Product name as shown on the pack" name="product_name" required />
                  <Field label="Country where you found it" name="country" list="report-countries"
                    placeholder="Type or choose a country" required />
                  <datalist id="report-countries">{countries.map(({ code, name }) => <option key={code} value={name} />)}</datalist>
                  <Field label="Batch or lot number (optional)" name="batch" />
                  <Field label="Expiry as shown on the pack (optional)" name="expiry" />
                </div>
                <Field label="Where the product came from (optional)" name="source" maxLength={250} />
              </fieldset>
              <fieldset disabled={pending}>
                <legend>What you noticed</legend>
                <label>What looked wrong?<textarea name="observation" rows={4} maxLength={1800} required /></label>
                <label className="concern-photos">Product photos (optional)
                  <input type="file" name="photos" accept={imageTypes.join(",")} multiple aria-describedby="concern-photo-help" />
                  <small id="concern-photo-help">Up to two JPG, PNG or WebP photos, 1 MB each.</small>
                </label>
                <label className="product-check">
                  <input type="checkbox" name="confirmed" required />
                  I have kept patient names, contact details, and medical records out of this flag and its photos.
                </label>
              </fieldset>
              {error && <p className="concern-error" ref={errorMessage} tabIndex={-1} role="alert">{error}</p>}
              <div className="concern-actions"><button className="search-button" disabled={pending}>{pending ? "Saving…" : "Save private concern"}</button></div>
            </form>
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
