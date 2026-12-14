import { useState } from "react";
import { CROSS_MARKET, marketLabel } from "../../content/crossMarket";
import { saveLinkReview } from "../../services/crossMarketService";
import { formatDate, formatDateTime } from "../../utils/date";
import { regulatorLabel } from "../../utils/text";

const TEXT = CROSS_MARKET.candidates;

function Candidate({ recordId, candidate, available, onSaved, onOpen }) {
  const review = candidate.review;
  const [note, setNote] = useState(review?.note || "");
  const [state, setState] = useState({ busy: "", error: "", message: "" });
  const hasLot = candidate.shared_lots.length > 0;

  async function decide(decision) {
    setState({ busy: decision, error: "", message: "" });
    try {
      await saveLinkReview(recordId, candidate.record_id, { decision, note });
      setState({ busy: "", error: "", message: TEXT.saved });
      onSaved();
    } catch (error) {
      setState({ busy: "", error: error.message || TEXT.error, message: "" });
    }
  }

  return (
    <li className="cm-candidate" data-decision={review?.decision || "none"}>
      <div className="cm-candidate-head">
        <div>
          <strong>{candidate.product_name || candidate.record_id}</strong>
          <span className="cm-muted">
            {regulatorLabel(candidate.source_org, candidate.source_org)} · {marketLabel(candidate.market)} ·{" "}
            {formatDate(candidate.publish_date)}
          </span>
        </div>
        <ul className="cm-chips" aria-label="Why this notice is listed">
          {candidate.basis.map((basis) => (
            <li key={basis} className={`cm-chip cm-chip--${basis}`}>{TEXT.basis[basis]}</li>
          ))}
          {candidate.same_market ? <li className="cm-chip">{TEXT.sameMarket}</li> : null}
        </ul>
      </div>
      <dl className="cm-facts">
        {hasLot ? (
          <div className="cm-fact-row">
            <dt>{TEXT.sharedLots}</dt>
            <dd>
              {candidate.shared_lots.map(({ lot, sources }) => (
                <span key={lot} className="cm-chip">
                  <code>{lot}</code>{" "}
                  <small>{sources.map((source) => CROSS_MARKET.reading.lotSource[source] || source).join(" / ")}</small>
                </span>
              ))}
            </dd>
          </div>
        ) : null}
        {candidate.shared_companies.length ? (
          <div className="cm-fact-row">
            <dt>{TEXT.sharedFirms}</dt>
            <dd>{candidate.shared_companies.join(", ")}</dd>
          </div>
        ) : null}
        <div className="cm-fact-row">
          <dt>{TEXT.sharedIngredients}</dt>
          <dd>{candidate.shared_ingredients.join(", ")}</dd>
        </div>
      </dl>
      {review ? (
        <p className={review.outdated ? "cm-warning" : "cm-decided"}>
          {review.outdated
            ? TEXT.outdated
            : TEXT.decided(TEXT.decisions[review.decision], review.reviewed_by, formatDateTime(review.reviewed_at))}
        </p>
      ) : null}
      <fieldset className="cm-decision" disabled={!available || Boolean(state.busy)}>
        <legend>{TEXT.decisionLegend}</legend>
        <label className="cm-note">
          {TEXT.noteLabel}
          <input value={note} maxLength={2000} onChange={(event) => setNote(event.target.value)} />
        </label>
        <div className="cm-decision-buttons">
          {Object.entries(TEXT.decisions).map(([decision, label]) => (
            <button
              key={decision}
              type="button"
              className="review-btn review-btn-close"
              aria-pressed={review?.decision === decision}
              disabled={decision === "same_lot" && !hasLot}
              title={decision === "same_lot" && !hasLot ? TEXT.sameLotNeedsLot : undefined}
              onClick={() => decide(decision)}
            >
              {state.busy === decision ? CROSS_MARKET.assessment.saving : label}
            </button>
          ))}
          <button type="button" className="cm-link-button" onClick={() => onOpen(candidate.record_id)}>
            {TEXT.open}
          </button>
        </div>
        <span role="status" className="cm-muted">{state.message}</span>
        {state.error ? <p className="cm-error">{state.error}</p> : null}
      </fieldset>
    </li>
  );
}

export default function CandidateList({ recordId, data, includeSameMarket, onToggle, onSaved, onOpen }) {
  return (
    <section className="cm-section" aria-labelledby="cm-candidates-heading">
      <h3 id="cm-candidates-heading">{TEXT.heading}</h3>
      <p className="cm-muted">{TEXT.intro}</p>
      <label className="cm-toggle">
        <input type="checkbox" checked={includeSameMarket} onChange={(event) => onToggle(event.target.checked)} />
        {TEXT.sameMarketToggle}
      </label>
      <p className="cm-muted">{TEXT.checked(data.checked_notices, data.checked_markets)}</p>
      {data.candidates.length === 0 ? (
        <p className="cm-empty-line">{TEXT.none}</p>
      ) : (
        <ul className="cm-candidates">
          {data.candidates.map((candidate) => (
            <Candidate
              key={`${recordId}-${candidate.record_id}-${candidate.review?.reviewed_at || ""}`}
              recordId={recordId}
              candidate={candidate}
              available={data.reviews_available}
              onSaved={onSaved}
              onOpen={onOpen}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
