import { useState } from "react";
import { CROSS_MARKET } from "../../content/crossMarket";
import { findLot } from "../../services/crossMarketService";
import { formatDate } from "../../utils/date";
import { regulatorLabel } from "../../utils/text";

const TEXT = CROSS_MARKET.lots;

export default function LotLookup({ onSelect }) {
  const [code, setCode] = useState("");
  const [state, setState] = useState({ result: null, busy: false, error: "" });

  async function search(event) {
    event.preventDefault();
    if (!/\d/.test(code)) {
      setState({ result: null, busy: false, error: TEXT.invalid });
      return;
    }
    setState({ result: null, busy: true, error: "" });
    try {
      setState({ result: await findLot(code.trim()), busy: false, error: "" });
    } catch {
      setState({ result: null, busy: false, error: TEXT.error });
    }
  }

  const { result, busy, error } = state;
  return (
    <section className="cm-panel" aria-labelledby="cm-lot-heading">
      <h2 id="cm-lot-heading">{TEXT.heading}</h2>
      <p className="cm-muted">{TEXT.intro}</p>
      <form className="cm-search" onSubmit={search}>
        <label>
          <span className="sr-only">{TEXT.label}</span>
          <input
            value={code}
            placeholder={TEXT.label}
            onChange={(event) => {
              setCode(event.target.value);
              if (error) setState({ result, busy, error: "" });
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "cm-lot-error" : undefined}
          />
        </label>
        <button type="submit" className="review-btn review-btn-close" disabled={busy}>
          {TEXT.button}
        </button>
      </form>
      {error ? <p id="cm-lot-error" className="cm-error">{error}</p> : null}
      {result ? (
        <div role="status">
          <p className="cm-muted">
            {result.notices.length ? TEXT.count(result.lot, result.notices.length) : TEXT.none(result.lot)}
          </p>
          <ul className="cm-notice-list">
            {result.notices.map((notice) => (
              <li key={notice.record_id}>
                <button type="button" className="cm-notice-option" onClick={() => onSelect(notice.record_id)}>
                  <strong>{notice.product_name || notice.record_id}</strong>
                  <span>
                    {regulatorLabel(notice.source_org, notice.source_org)} · {formatDate(notice.publish_date)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
