import { REVIEW } from "../../content/review";

const { evidence } = REVIEW;

export default function ReviewEvidence({ record }) {
  const ingredients = record.matched_inns || [];

  return (
    <section className="detail-section" aria-label={evidence.heading}>
      <h3>{evidence.heading}</h3>
      <p>
        {ingredients.length
          ? evidence.match(ingredients, record.catalog_match)
          : evidence.missingMatch}
      </p>
      <p><strong>{evidence.unverified}</strong> {evidence.instructions}</p>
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
