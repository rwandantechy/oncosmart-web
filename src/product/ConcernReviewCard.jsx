import { useEffect, useId, useState } from "react";
import Icon from "../components/Icon";
import { concernPhoto, reviewConcern } from "../services/productService";
import { formatDate } from "../utils/date";

const statuses = { new: "New", in_review: "In review", closed: "Closed" };
const preferences = {
  flag_follow_up: "Follow-up about this flag",
  product_alerts: "Product alerts",
  survey_invites: "Surveys",
};

function ConcernPhotos({ reference, count }) {
  const [selection, setSelection] = useState(null);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!selection) return;
    const controller = new AbortController();
    let objectUrl;
    concernPhoto(reference, selection.index, controller.signal)
      .then(({ blob, filename }) => {
        if (controller.signal.aborted) return;
        objectUrl = URL.createObjectURL(blob);
        setResult({ selection, objectUrl, filename, image: blob.type.startsWith("image/") });
      })
      .catch(() => {
        if (!controller.signal.aborted) setResult({ selection, error: true });
      });
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [reference, selection]);

  const active = result?.selection === selection ? result : null;

  return (
    <section className="concern-review-section">
      <h3>Product photos <span className="concern-count">{count}</span></h3>
      <div className="concern-photo-actions">
        {Array.from({ length: count }, (_, index) => (
          <button key={index} type="button" className="concern-subtle-button"
            aria-pressed={selection?.index === index}
            onClick={() => setSelection(selection?.index === index ? null : { index })}>
            Photo {index + 1}
          </button>
        ))}
      </div>
      {selection && !active && <p role="status">Loading photo…</p>}
      {active?.error && <p role="alert">Photo could not be loaded. <button type="button" className="concern-subtle-button"
        onClick={() => setSelection({ index: selection.index })}>Try again</button></p>}
      {active?.objectUrl && (
        <figure className="concern-photo-preview">
          {active.image && <img src={active.objectUrl} alt={`Product photo ${selection.index + 1} from the reporter`} />}
          <figcaption>
            <a className="concern-subtle-button" href={active.objectUrl} download={active.filename || "product-photo"}>
              <Icon name="download" /> Download photo {selection.index + 1}
            </a>
          </figcaption>
        </figure>
      )}
    </section>
  );
}

function ReporterProfile({ profile }) {
  const context = [profile.profession, profile.practice_setting, profile.country].filter(Boolean);

  return (
    <details className="concern-profile">
      <summary>Reporter profile and contact permissions</summary>
      {context.length > 0 && <p>{context.join(" · ")}</p>}
      {profile.email && <p className="concern-profile-email">{profile.email}</p>}
      <dl className="concern-permissions">
        {Object.entries(preferences).map(([key, label]) => (
          <div key={key}>
            <dt>{label}</dt>
            <dd>{profile[key] === true ? "Allowed" : profile[key] === false ? "Declined" : "Unrecorded"}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

export default function ConcernReviewCard({ flag }) {
  const notesId = useId();
  const [expanded, setExpanded] = useState(false);
  const [savedStatus, setSavedStatus] = useState(flag.status);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const pack = [
    ["Batch or lot", flag.batch],
    ["Expiry", flag.expiry],
    ["Product source", flag.source],
  ];

  async function save(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setFeedback(null);
    setSaving(true);
    try {
      const result = await reviewConcern(flag.id, { status: data.get("status"), notes: data.get("notes") });
      setSavedStatus(result.status);
      setFeedback({ text: "Review saved." });
    } catch {
      setFeedback({ error: true, text: "Review could not be saved. Try again." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <details className="concern-review-card" onToggle={(event) => setExpanded(event.currentTarget.open)}>
      <summary className="concern-review-heading">
        <span className="concern-title-group">
          <strong>{flag.product_name}</strong>
          <span className="concern-title-meta">
            {flag.country && <span>{flag.country}</span>}
            {flag.created_at && <time dateTime={flag.created_at}>{formatDate(flag.created_at)}</time>}
          </span>
        </span>
        <span className="concern-status" data-status={savedStatus}>{statuses[savedStatus] || "Unknown status"}</span>
        <Icon name="chevronDown" />
      </summary>

      <div className="concern-review-body">
        <div className="concern-report">
          <section className="concern-review-section">
            <h3>Reported observation</h3>
            <p className="concern-observation">{flag.observation || "No observation provided."}</p>
          </section>
          <section className="concern-review-section">
            <h3>Product and pack</h3>
            <dl className="concern-pack">
              {pack.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value || "Not provided"}</dd></div>)}
            </dl>
          </section>
          {expanded && flag.photo_count > 0 && <ConcernPhotos reference={flag.id} count={flag.photo_count} />}
          {flag.profile && <ReporterProfile profile={flag.profile} />}
        </div>

        <section className="concern-review-controls">
          <h3>Review decision</h3>
          <form className="product-form" onSubmit={save} aria-busy={saving}>
            <label>Review status
              <select name="status" defaultValue={flag.status} disabled={saving}>
                {Object.entries(statuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
              </select>
            </label>
            <label>Internal notes
              <textarea name="notes" rows={4} maxLength={250}
                aria-describedby={notesId} defaultValue={flag.notes || ""} disabled={saving} />
              <small id={notesId}>Up to 250 characters.</small>
            </label>
            <button className="concern-save" type="submit" disabled={saving}>{saving ? "Saving…" : "Save review"}</button>
            {feedback && <p role={feedback.error ? "alert" : "status"}>{feedback.text}</p>}
          </form>
        </section>
      </div>
      <p className="concern-reference"><span>Report reference</span> <code>{flag.id}</code></p>
    </details>
  );
}
