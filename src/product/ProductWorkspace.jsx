import { useEffect, useState } from "react";
import { useSessionUser } from "../auth/SessionContext";
import AdminLayout from "../components/layout/AdminLayout";
import { ADMIN_ROLE } from "../config/auth";
import { ROUTES } from "../config/routes";
import { WORKSPACE_SECTIONS } from "../content/site";
import * as api from "../services/productService";
import ConcernReviewCard from "./ConcernReviewCard";

const identity = [
  ["brand", "Brand"], ["licence_holder", "Licence holder"], ["manufacturer", "Manufacturer"],
  ["strength", "Strength", "text", false], ["dosage_form", "Dosage form", "text", false],
];
const registrationFields = [
  ...identity, ["country", "Market"], ["registration_number", "Registration number"],
  ["registry_url", "Official registry URL", "url"], ["checked_on", "Registry checked on", "date"],
];
const sections = { concerns: "Private concerns", notices: "Published notices" };

function Fields({ fields, values = {}, readOnly = [] }) {
  return <div className="product-fields">{fields.map(([key, label, type = "text", required = true]) => (
    <label key={key}>{label}<input name={key} type={type} defaultValue={values[key] || ""} required={required} readOnly={readOnly.includes(key)} /></label>
  ))}</div>;
}

function valuesFor(data, fields) {
  return Object.fromEntries(fields.map(([key]) => [key, data.get(key)]));
}

function useAction() {
  const [state, setState] = useState({ busy: false, message: "", error: false });
  async function run(operation, message = "") {
    setState({ busy: true, message: "", error: false });
    try {
      const value = await operation();
      setState({ busy: false, message, error: false });
      return value;
    } catch (error) {
      setState({ busy: false, message: error.message, error: true });
      return null;
    }
  }
  return { ...state, run };
}

function Feedback({ action }) {
  return action.message ? <p role={action.error ? "alert" : "status"}>{action.message}</p> : null;
}

function ProductDisclosure({ title, children }) {
  const [opened, setOpened] = useState(false);
  return (
    <details className="card product-stack" onToggle={(event) => {
      if (event.currentTarget.open) setOpened(true);
    }}>
      <summary>{title}</summary>
      {opened && children}
    </details>
  );
}

function Listings({ kind, revision, children }) {
  const [offset, setOffset] = useState(0);
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let current = true;
    setError("");
    setItems(null);
    api.list(kind, offset).then((rows) => {
      if (current) setItems(rows);
    }).catch((failure) => {
      if (current) setError(failure.message);
    });
    return () => { current = false; };
  }, [kind, offset, revision]);
  if (error) return <p role="alert">{error}</p>;
  if (!items) return <p role="status">Loading…</p>;
  return (
    <div className="product-stack">
      {items.length ? items.map(children) : <p>No records on this page.</p>}
      <div className="card-actions">
        {offset > 0 && <button className="secondary-button" onClick={() => setOffset(offset - 50)}>Previous</button>}
        {items.length === 50 && <button className="secondary-button" onClick={() => setOffset(offset + 50)}>Next</button>}
      </div>
    </div>
  );
}

function NoticeAndMatchTools() {
  const action = useAction();
  const [notices, setNotices] = useState([]);
  const [searched, setSearched] = useState(false);
  const [recent, setRecent] = useState(null);
  const [selected, setSelected] = useState(null);
  const [history, setHistory] = useState(null);
  const [revision, setRevision] = useState(0);

  async function search(event) {
    event.preventDefault();
    const query = new FormData(event.currentTarget).get("search");
    const result = await action.run(() => api.findNotices(query));
    if (result) {
      setSelected(null);
      setHistory(null);
      setNotices(result.items);
      setSearched(true);
    }
  }

  function correct() {
    void action.run(() => api.correctNotice(selected.record_id), "Correction draft opened in Notice review.");
  }

  async function withdraw(event) {
    event.preventDefault();
    const reason = new FormData(event.currentTarget).get("reason");
    const result = await action.run(() => api.withdrawNotice(selected.record_id, reason), "Notice withdrawn from public search.");
    if (result) {
      setNotices(notices.filter((row) => row.record_id !== selected.record_id));
      setSelected(null);
      setHistory(null);
    }
  }

  async function confirm(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const result = await action.run(() => api.confirmMatch(selected.record_id, {
      ...valuesFor(values, identity),
      registration_id: values.get("registration_id"),
      evidence_url: values.get("evidence_url"),
      review_notes: values.get("review_notes"),
      evidence_confirmed: values.has("evidence_confirmed"),
    }), "Verified registration is visible on this alert.");
    if (result) setRevision(revision + 1);
  }

  return (
    <div className="product-stack">
      <section className="card product-stack">
        <h2>Find a published notice</h2>
        <form className="product-form" onSubmit={search}>
          <label>Product or issue<input name="search" type="search" required /></label>
          <div><button className="secondary-button" disabled={action.busy}>Search notices</button></div>
        </form>
        {searched && notices.length === 0 && <p>No published notices match this search.</p>}
        {notices.length > 0 && <label>Published notice<select value={selected?.record_id || ""} onChange={(event) => {
          setSelected(notices.find((notice) => notice.record_id === event.target.value) || null);
          setHistory(null);
        }}><option value="">Choose a notice</option>{notices.map((notice) =>
          <option key={notice.record_id} value={notice.record_id}>{notice.product_name} · {notice.source_org} · {notice.publish_date}</option>
        )}</select></label>}
        <Feedback action={action} />
        {selected && (
          <>
            <a href={selected.source_url} target="_blank" rel="noreferrer">Read the original notice</a>
            <div className="card-actions">
              <button className="secondary-button" disabled={action.busy} onClick={correct}>Open correction draft</button>
              <button className="secondary-button" disabled={action.busy} onClick={async () => setHistory(await action.run(() => api.publicationHistory(selected.record_id)))}>Publication history</button>
            </div>
            {history && (history.length ? <ul>{history.map((item, index) => (
              <li key={index}>{item.at?.slice(0, 10)} · {item.action.replaceAll("_", " ")}{item.reason ? ` · ${item.reason}` : ""}</li>
            ))}</ul> : <p>No publication changes have been recorded.</p>)}
            <details>
              <summary>Withdraw this notice</summary>
              <form className="product-form" onSubmit={withdraw}>
                <label>Reason for withdrawal<textarea name="reason" maxLength={1800} required /></label>
                <div><button className="secondary-button" disabled={action.busy}>Withdraw from public search</button></div>
              </form>
            </details>
          </>
        )}
      </section>
      <details className="card product-stack">
        <summary>Recent publication changes</summary>
        <div><button type="button" className="secondary-button" disabled={action.busy}
          onClick={async () => setRecent(await action.run(api.recentPublicationHistory))}>Load publication history</button></div>
        {recent && (recent.length ? <ul>{recent.map((item) => (
          <li key={item.record_id}>{item.product_name || item.record_id} · {item.last_event.action.replaceAll("_", " ")}
            {" · "}{item.last_event.at.slice(0, 10)}{item.last_event.reason ? ` · ${item.last_event.reason}` : ""}
          </li>
        ))}</ul> : <p>No publication changes have been recorded.</p>)}
      </details>
      {selected && (
        <ProductDisclosure title="Confirm a cross-market match" key={selected.record_id}>
          <p>Copy the product details confirmed by the original notice and supporting evidence. They must agree with the active registry record.</p>
          <form className="product-form" onSubmit={confirm}>
            <Listings kind="registrations" revision={revision}>{(row) => row.active && (
              <label className="product-check" key={row.id}>
                <input required type="radio" name="registration_id" value={row.id} />
                {row.brand} · {row.country} · {row.registration_number}
              </label>
            )}</Listings>
            <Fields fields={identity} />
            <label>Official supporting evidence URL<input name="evidence_url" type="url" required defaultValue={selected.source_url} /></label>
            <label>Basis for confirming the match<textarea name="review_notes" maxLength={1800} required /></label>
            <label className="product-check"><input type="checkbox" name="evidence_confirmed" required />
              I verified these product details against the linked notice evidence and the official registry.
            </label>
            <div><button className="secondary-button" disabled={action.busy}>Confirm and publish match</button></div>
          </form>
        </ProductDisclosure>
      )}
      <ProductDisclosure title="Registration matches">
        <Listings kind="matches" revision={revision}>{(match) => (
          <div key={match.id}>
            <p>{match.active ? "Confirmed" : "Withdrawn"} · <a href={match.evidence_url} target="_blank" rel="noreferrer">Match evidence</a></p>
            <p>{match.review_notes}</p>
            {match.active && <button className="secondary-button" disabled={action.busy} onClick={async () => {
              if (await action.run(() => api.removeMatch(match.id), "Match withdrawn.")) setRevision(revision + 1);
            }}>Withdraw match</button>}
          </div>
        )}</Listings>
      </ProductDisclosure>
    </div>
  );
}

function RegistryTools() {
  const action = useAction();
  const [editing, setEditing] = useState(null);
  const [revision, setRevision] = useState(0);
  async function save(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const registration = {
      ...valuesFor(form, registrationFields),
      active: form.has("active"),
      agreement_id: editing?.agreement_id || null,
    };
    if (await action.run(() => api.saveRegistration(registration), "Registry evidence saved.")) {
      setRevision(revision + 1);
      setEditing(null);
    }
  }
  return (
    <div className="product-stack">
      <h2>Record official registry evidence</h2>
      <form className="product-form" onSubmit={save} key={editing?.id || revision}>
        <Fields fields={registrationFields} values={editing || {}} readOnly={editing ? ["country", "registration_number"] : []} />
        <label className="product-check"><input type="checkbox" name="active" defaultChecked={editing?.active ?? true} />Active registration</label>
        <div className="card-actions">
          <button className="secondary-button" disabled={action.busy}>Save registration</button>
          {editing && <button type="button" className="secondary-button" onClick={() => setEditing(null)}>Add another</button>}
        </div>
      </form>
      <Feedback action={action} />
      <Listings kind="registrations" revision={revision}>{(row) => (
        <div key={row.id} className="card-actions">
          <span>{row.brand} · {row.country} · {row.registration_number} · {row.active ? "Active" : "Inactive"}</span>
          <a href={row.registry_url} target="_blank" rel="noreferrer">Registry source</a>
          <button className="secondary-button" onClick={() => setEditing(row)}>Edit</button>
        </div>
      )}</Listings>
    </div>
  );
}

export default function ProductWorkspace() {
  const isAdmin = useSessionUser()?.role === ADMIN_ROLE;
  const [section, setSection] = useState("concerns");

  return (
    <AdminLayout active={WORKSPACE_SECTIONS.product} icon="review" title="Product stewardship">
      {!isAdmin ? <p role="alert">Product stewardship is available to workspace administrators.</p> : (
        <div className="product-stack">
          <nav className="stewardship-nav" aria-label="Product stewardship sections">
            {Object.entries(sections).map(([key, label]) => (
              <button key={key} type="button" className="secondary-button" aria-pressed={section === key} onClick={() => setSection(key)}>{label}</button>
            ))}
          </nav>
          {section === "notices" && <>
            <NoticeAndMatchTools />
            <ProductDisclosure title="Market registrations"><RegistryTools /></ProductDisclosure>
          </>}
          {section === "concerns" && (
            <section className="stewardship-concerns" aria-labelledby="private-concerns-heading">
              <h2 id="private-concerns-heading">Private product concerns</h2>
              <Listings kind="concerns">{(flag) => <ConcernReviewCard key={flag.id} flag={flag} />}</Listings>
            </section>
          )}
        </div>
      )}
    </AdminLayout>
  );
}
