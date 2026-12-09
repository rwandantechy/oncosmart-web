import { REVIEW } from "../../content/review";

const { evidence } = REVIEW;

export default function ReviewEvidence({ record }) {
  const ingredients = record.matched_inns || [];
  const status = { eligible: "Eligible product", conditional: "Eligibility unresolved", excluded: "Outside collection scope" };
  const result = status[record.oncology_eligibility] || "Eligibility decision missing";

  return (
    <section className="detail-section" aria-label={evidence.heading}>
      <h3>{evidence.heading}</h3>
      <p>
        {ingredients.length
          ? `Matched INN${ingredients.length > 1 ? "s" : ""} · ${ingredients.join(", ")}`
          : evidence.missingMatch}
      </p>
      <p><strong>{result}.</strong> {record.eligibility_reason || evidence.instructions}</p>
      {record.source_fallback_url ? (
        <div className="detail-actions">
          {record.source_recall_number ? (
            <p>{evidence.recallNumber(record.source_recall_number)}</p>
          ) : null}
          <a href={record.source_fallback_url} target="_blank" rel="noreferrer">
            {evidence.fdaFallback}
          </a>
        </div>
      ) : null}
    </section>
  );
}
