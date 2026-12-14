import { useCallback, useState } from "react";
import useAsyncData from "../../hooks/useAsyncData";
import { CROSS_MARKET } from "../../content/crossMarket";
import { searchAlerts } from "../../services/alertsService";
import { formatDate } from "../../utils/date";
import { regulatorLabel } from "../../utils/text";

const PAGE_SIZE = 25;
const TEXT = CROSS_MARKET.picker;

export default function NoticePicker({ selectedId, onSelect }) {
  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState("");
  const load = useCallback(
    () => searchAlerts({ filters: { q: query }, page: 1, pageSize: PAGE_SIZE }),
    [query],
  );
  const { data, loading, error } = useAsyncData(load, { errorMessage: TEXT.error });
  const items = data?.items || [];

  return (
    <section className="cm-panel" aria-labelledby="cm-picker-heading">
      <h2 id="cm-picker-heading">{TEXT.heading}</h2>
      <form
        className="cm-search"
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          setQuery(draft.trim());
        }}
      >
        <label>
          <span className="sr-only">{TEXT.searchLabel}</span>
          <input
            type="search"
            value={draft}
            placeholder={TEXT.searchPlaceholder}
            onChange={(event) => setDraft(event.target.value)}
          />
        </label>
        <button type="submit" className="review-btn review-btn-close">{TEXT.searchButton}</button>
      </form>
      {error ? <p className="error-banner">{error}</p> : null}
      {loading ? <p className="cm-muted" role="status">{TEXT.loading}</p> : null}
      {!loading && !error && items.length === 0 ? <p className="cm-muted">{TEXT.empty}</p> : null}
      <ul className="cm-notice-list">
        {items.map((item) => (
          <li key={item.record_id}>
            <button
              type="button"
              className="cm-notice-option"
              aria-pressed={item.record_id === selectedId}
              onClick={() => onSelect(item.record_id)}
            >
              <strong>{item.product_name || item.record_id}</strong>
              <span>
                {regulatorLabel(item.source_org, item.source_org)} · {formatDate(item.publish_date)}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
