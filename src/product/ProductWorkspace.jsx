import { useEffect, useState } from "react";
import AdminLayout from "../components/layout/AdminLayout";
import { ROUTES } from "../config/routes";
import { WORKSPACE_SECTIONS } from "../content/site";
import * as api from "../services/productService";

const identity = [
  ["brand", "Brand"], ["licence_holder", "Licence holder"], ["manufacturer", "Manufacturer"],
  ["strength", "Strength", "text", false], ["dosage_form", "Dosage form", "text", false],
];
const registrationFields = [
  ...identity, ["country", "Market"], ["registration_number", "Registration number"],
  ["registry_url", "Official registry URL", "url"], ["checked_on", "Registry checked on", "date"],
];
const agreementFields = [
  ["organisation", "Partner organisation"], ["agreement_reference", "Agreement reference"],
  ["data_owner", "Data owner"], ["country", "Market"], ["signed_on", "Date signed", "date", false],
  ["ends_on", "End date", "date", false],
];
const choices = { flag_follow_up: "Follow-up about this flag", product_alerts: "Product alerts", survey_invites: "Surveys" };
const sections = { notices: "Alert publication", registrations: "Market registrations", concerns: "Private concerns", partners: "Partner agreements" };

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
        <h2>Review published notices</h2>
        <p>Country coverage and collection status are available on <a href={ROUTES.home}>public search</a>. Review new drafts in <a href={ROUTES.adminReview}>Notice review</a>.</p>
        <form className="product-form" onSubmit={search}>
          <label>Search published notices<input name="search" required /></label>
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
      <section className="card product-stack">
        <h2>Recent publication changes</h2>
        <div><button type="button" className="secondary-button" disabled={action.busy}
          onClick={async () => setRecent(await action.run(api.recentPublicationHistory))}>Load publication history</button></div>
        {recent && (recent.length ? <ul>{recent.map((item) => (
          <li key={item.record_id}>{item.product_name || item.record_id} · {item.last_event.action.replaceAll("_", " ")}
            {" · "}{item.last_event.at.slice(0, 10)}{item.last_event.reason ? ` · ${item.last_event.reason}` : ""}
          </li>
        ))}</ul> : <p>No publication changes have been recorded.</p>)}
      </section>
      {selected && (
        <section className="card product-stack" key={selected.record_id}>
          <h2>Confirm a cross-market match</h2>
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
        </section>
      )}
      <section className="card product-stack">
        <h2>Registration matches</h2>
        <Listings kind="matches" revision={revision}>{(match) => (
          <div key={match.id}>
            <p>{match.active ? "Confirmed" : "Withdrawn"} · <a href={match.evidence_url} target="_blank" rel="noreferrer">Match evidence</a></p>
            <p>{match.review_notes}</p>
            {match.active && <button className="secondary-button" disabled={action.busy} onClick={async () => {
              if (await action.run(() => api.removeMatch(match.id), "Match withdrawn.")) setRevision(revision + 1);
            }}>Withdraw match</button>}
          </div>
        )}</Listings>
      </section>
    </div>
  );
}

function RegistryTools() {
  const action = useAction();
  const [editing, setEditing] = useState(null);
  const [revision, setRevision] = useState(0);
  const [agreements, setAgreements] = useState([]);
  useEffect(() => {
    let current = true;
    api.list("partners").then((records) => { if (current) setAgreements(records); }).catch(() => {});
    return () => { current = false; };
  }, []);
  async function save(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (await action.run(() => api.saveRegistration({ ...valuesFor(form, registrationFields), active: form.has("active"), agreement_id: form.get("agreement_id") || null }), "Registry evidence saved.")) {
      setRevision(revision + 1);
      setEditing(null);
    }
  }
  return (
    <div className="card product-stack">
      <h2>Record official registry evidence</h2>
      <form className="product-form" onSubmit={save} key={editing?.id || revision}>
        <Fields fields={registrationFields} values={editing || {}} readOnly={editing ? ["country", "registration_number"] : []} />
        <label>Partner agreement (optional)<select name="agreement_id" defaultValue={editing?.agreement_id || ""}>
          <option value="">Independent registry evidence</option>
          {editing?.agreement_id && !agreements.some((entry) => entry.id === editing.agreement_id) &&
            <option value={editing.agreement_id}>Current agreement</option>}
          {agreements.map((entry) => <option key={entry.id} value={entry.id}>{entry.organisation} · {entry.agreement_reference}</option>)}
        </select></label>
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

function ConcernReview({ flag, onChange }) {
  const action = useAction();
  async function save(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = await action.run(() => api.reviewConcern(flag.id, {
      status: form.get("status"), notes: form.get("notes"),
    }), "Review saved.");
    if (result) onChange();
  }

  function download(index) {
    void action.run(async () => {
      const { blob, filename } = await api.concernPhoto(flag.id, index);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename || "product-photo";
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  }

  return (
    <details className="card product-stack">
      <summary>{flag.product_name} · {flag.country} · {flag.status.replaceAll("_", " ")}</summary>
      <p>Reference {flag.id} · {flag.created_at?.slice(0, 10)}</p>
      <dl className="product-fields">
        {["batch", "expiry", "source", "observation"].map((key) => <div key={key}><dt>{key}</dt><dd>{flag[key] || "—"}</dd></div>)}
      </dl>
      {!!flag.photo_count && <div className="card-actions">{Array.from({ length: flag.photo_count }, (_, index) => (
        <button key={index} className="secondary-button" disabled={action.busy} onClick={() => download(index)}>Download photo {index + 1}</button>
      ))}</div>}
      {flag.profile && <div>
        <h3>Optional reporter profile</h3>
        <p>{flag.profile.profession} · {flag.profile.practice_setting} · {flag.profile.country}</p>
        {flag.profile.email && <p>{flag.profile.email}</p>}
        <ul>{Object.entries(choices).map(([key, label]) => <li key={key}>{label} · {flag.profile[key] ? "Allowed" : "Declined"}</li>)}</ul>
      </div>}
      <form className="product-form" onSubmit={save}>
        <label>Review status<select name="status" defaultValue={flag.status}>
          <option value="new">New</option><option value="in_review">In review</option><option value="closed">Closed</option>
        </select></label>
        <label>Internal notes<textarea name="notes" maxLength={250} defaultValue={flag.notes || ""} /></label>
        <div><button className="secondary-button" disabled={action.busy}>Save review</button></div>
      </form>
      <Feedback action={action} />
    </details>
  );
}

function PartnerTools() {
  const action = useAction();
  const [editing, setEditing] = useState(null);
  const [revision, setRevision] = useState(0);
  async function save(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const fields = valuesFor(form, agreementFields);
    if (await action.run(() => api.saveAgreement(editing?.id, {
      ...fields, signed_on: fields.signed_on || null, ends_on: fields.ends_on || null,
      status: form.get("status"), permitted_use: form.get("permitted_use"),
      allow_public_matches: form.has("allow_public_matches"),
    }), "Partner agreement saved.")) {
      setEditing(null);
      setRevision(revision + 1);
    }
  }
  return (
    <div className="card product-stack">
      <h2>Record partner agreements</h2>
      <form className="product-form" onSubmit={save} key={editing?.id || revision}>
        <Fields fields={agreementFields} values={editing || {}} />
        <label>Permitted use<textarea name="permitted_use" required maxLength={1800} defaultValue={editing?.permitted_use} /></label>
        <label className="product-check">
          <input type="checkbox" name="allow_public_matches" defaultChecked={editing?.allow_public_matches || false} />
          Agreement permits verified registry matches to appear publicly
        </label>
        <label>Status<select name="status" defaultValue={editing?.status || "draft"}>
          <option value="draft">Draft</option><option value="active">Active</option><option value="ended">Ended</option>
        </select></label>
        <div className="card-actions">
          <button className="secondary-button" disabled={action.busy}>Save agreement</button>
          {editing && <button type="button" className="secondary-button" onClick={() => setEditing(null)}>Add another</button>}
        </div>
      </form>
      <Feedback action={action} />
      <Listings kind="partners" revision={revision}>{(row) => (
        <div key={row.id} className="card-actions">
          <span>{row.organisation} · {row.agreement_reference} · {row.data_owner} · {row.status}</span>
          <button className="secondary-button" onClick={() => setEditing(row)}>Edit</button>
        </div>
      )}</Listings>
    </div>
  );
}

export default function ProductWorkspace() {
  const [section, setSection] = useState("notices");
  const [revision, setRevision] = useState(0);
  const [access, setAccess] = useState({ loading: true, error: "" });
  useEffect(() => {
    let current = true;
    api.list("matches").then(() => {
      if (current) setAccess({ loading: false, error: "" });
    }).catch((error) => {
      if (current) setAccess({ loading: false, error: error.message });
    });
    return () => { current = false; };
  }, []);

  return (
    <AdminLayout active={WORKSPACE_SECTIONS.product} icon="review" title="Product stewardship">
      {access.loading ? <p role="status">Checking access…</p> : access.error ? <p role="alert">{access.error}</p> : (
        <div className="product-stack">
          <nav className="card-actions" aria-label="Product stewardship sections">
            {Object.entries(sections).map(([key, label]) => (
              <button key={key} type="button" className="secondary-button" aria-pressed={section === key} onClick={() => setSection(key)}>{label}</button>
            ))}
          </nav>
          {section === "notices" && <NoticeAndMatchTools />}
          {section === "registrations" && <RegistryTools />}
          {section === "concerns" && <Listings kind="concerns" revision={revision}>{(flag) =>
            <ConcernReview key={flag.id} flag={flag} onChange={() => setRevision(revision + 1)} />
          }</Listings>}
          {section === "partners" && <PartnerTools />}
        </div>
      )}
    </AdminLayout>
  );
}
