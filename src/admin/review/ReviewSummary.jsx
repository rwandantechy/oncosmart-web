import { useEffect, useState } from "react";
import { summarizeReview } from "../../services/reviewService";

const SOURCE_LABELS = {
  official_source: "AI overview based on the official source.",
  excerpt: "AI overview based on an excerpt from the official source.",
  saved_record: "AI overview based on the saved record. Check the original notice for the full details.",
};

function SummaryResult({ recordId, onRetry }) {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    summarizeReview(recordId, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setSummary(result);
      })
      .catch((failure) => {
        if (!controller.signal.aborted) setError(failure.message);
      });
    return () => controller.abort();
  }, [recordId]);

  if (error) {
    return <>
      <p role="alert">{error}</p>
      <button type="button" className="secondary-button" onClick={onRetry}>Try again</button>
    </>;
  }
  if (!summary) return <p role="status">Preparing an overview…</p>;

  const fromOfficialSource = summary.source_scope !== "saved_record";
  const details = [
    [summary.generated || fromOfficialSource ? "What is affected" : "Saved product details", summary.affected],
    ["Reported distribution", summary.distribution],
    ["Recall status", summary.recall_status],
    ["Regulator instructions", summary.instructions],
    ["Open questions", summary.uncertainty],
  ].filter(([, value]) => value);
  let sourceLabel = "AI overview unavailable. Saved details may appear in the original language.";
  if (summary.generated) sourceLabel = SOURCE_LABELS[summary.source_scope];
  else if (fromOfficialSource) sourceLabel = "Facts from the official record. AI overview unavailable.";

  return (
    <div className="review-summary-result" aria-live="polite">
      {summary.medicine_use && (
        <div className="review-summary-oncology">
          <p><strong>What this medicine is used for</strong></p>
          <p>{summary.medicine_use.remark}</p>
          <a href={summary.medicine_use.source_url} target="_blank" rel="noreferrer">
            Verify the medicine’s use
          </a>
        </div>
      )}
      <p className="review-summary-source">{sourceLabel}</p>
      <p>{summary.overview}</p>
      {details.length > 0 && (
        <dl>{details.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}</dl>
      )}
      {summary.oncology_context && (
        <div className="review-summary-oncology">
          <p><strong>Supportive care / diagnostic overlap · Indirect</strong></p>
          <p>{summary.oncology_context.remark}</p>
          <a href={summary.oncology_context.source_url} target="_blank" rel="noreferrer">
            Verify this use
          </a>
        </div>
      )}
      {summary.source_url && (
        <a href={summary.source_url} target="_blank" rel="noreferrer">Open the official source</a>
      )}
      {!summary.generated && summary.ai_unavailable !== "disabled" && (
        <button type="button" className="secondary-button" onClick={onRetry}>Retry AI overview</button>
      )}
    </div>
  );
}

export default function ReviewSummary({ record }) {
  const [attempt, setAttempt] = useState(0);
  const generate = () => setAttempt((current) => current + 1);
  const treatmentReference = record.eligibility_evidence?.find(
    (url) => typeof url === "string" && url.startsWith("https://"),
  );

  return (
    <section className="detail-section review-summary" aria-labelledby="review-summary-heading">
      <h3 id="review-summary-heading">Notice overview</h3>
      {record.oncology_eligibility === "eligible" && (
        <div className="review-summary-oncology">
          <p><strong>Direct cancer treatment</strong></p>
          <p>{record.eligibility_reason || "The affected medicine has a verified cancer-treatment indication."}</p>
          {treatmentReference && (
            <a href={treatmentReference} target="_blank" rel="noreferrer">Verify the cancer-treatment indication</a>
          )}
        </div>
      )}
      {attempt > 0
        ? <SummaryResult key={attempt} recordId={record.record_id} onRetry={generate} />
        : <button type="button" className="secondary-button" onClick={generate}>Generate AI overview</button>}
    </section>
  );
}
