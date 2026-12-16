import Icon from "../components/Icon";
import { formatDate } from "../utils/date";
import { regulatorLabel } from "../utils/text";

export default function AlertCard({ alert, onCheckRegistrations }) {
  const title = alert.product_name || "Product name unavailable";

  return (
    <article className="notice-card">
      <div className="notice-meta">
        <strong>{regulatorLabel(alert.source_org, "Regulator unavailable")}</strong>
        {alert.source_country && <span>{alert.source_country}</span>}
        {alert.publish_date && <time dateTime={alert.publish_date}>{formatDate(alert.publish_date)}</time>}
      </div>
      <h3>{title}</h3>
      <p>{alert.reason || "The regulator did not provide a reason in this record."}</p>
      <div className="notice-source-actions">
        {alert.source_url && (
          <a className="notice-source-link" href={alert.source_url} target="_blank" rel="noreferrer"
            aria-label={`Open regulator notice for ${title} (new tab)`}>
            Open regulator notice <Icon name="arrowUpRight" />
          </a>
        )}
        {alert.source_fallback_url && (
          <a href={alert.source_fallback_url} target="_blank" rel="noreferrer">FDA enforcement data (JSON)</a>
        )}
        <button type="button" className="secondary-button" aria-haspopup="dialog"
          aria-label={`What to check for ${title}`}
          onClick={(event) => onCheckRegistrations(alert, event.currentTarget)}>
          What to check
        </button>
      </div>
    </article>
  );
}
