import { GLANCE } from "../content/glance";
import { MarketMatches } from "../product/MarketAndCoverage";
import { formatDate } from "../utils/date";
import { regulatorLabel } from "../utils/text";

export default function AlertCard({ alert }) {
  const title = alert.product_name || "Product name unavailable";
  const productFields = [
    ["Manufacturer", alert.manufacturer],
    ["Distributor", alert.distributor],
  ].filter(([, value]) => value);

  return (
    <article className="notice-card">
      <div className="notice-meta">
        <strong>{regulatorLabel(alert.source_org, "Regulator unavailable")}</strong>
        {alert.source_country && <span>{alert.source_country}</span>}
        {alert.publish_date && <time dateTime={alert.publish_date}>{formatDate(alert.publish_date)}</time>}
      </div>
      <h3>{title}</h3>
      <NoticeGlance glance={alert.glance} reason={alert.reason} />
      <div className="notice-source-actions">
        {alert.source_url && (
          <a className="notice-source-link" href={alert.source_url} target="_blank" rel="noreferrer"
            aria-label={`Open regulator notice for ${title} (new tab)`}>
            Open regulator notice <span aria-hidden="true">↗</span>
          </a>
        )}
        {alert.source_fallback_url && (
          <a href={alert.source_fallback_url} target="_blank" rel="noreferrer">FDA enforcement data (JSON)</a>
        )}
      </div>
      <details className="notice-pack-details">
        <summary>Product and pack details</summary>
        {productFields.length > 0 && <dl>
          {productFields.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
        </dl>}
        {alert.more_info
          ? <p>{alert.more_info}</p>
          : <p>No additional pack or lot details are available in this record.</p>}
      </details>
      <MarketMatches recordId={alert.record_id} />
    </article>
  );
}

/** What kind of notice, what went wrong and which lots, readable without opening anything. */
function NoticeGlance({ glance, reason }) {
  const wording = (reason || "").trim();
  if (!glance) return <p>{wording || GLANCE.noReason}</p>;

  const plain = GLANCE.problems[glance.problem];
  const headline = plain || glance.event;
  // The event is the regulator's own text: show it once, inside their wording when it came from there.
  const eventInWording = Boolean(glance.event && wording.includes(glance.event.replace(/…$/, "").slice(1)));
  const detail = plain && glance.event && !eventInWording ? glance.event : null;
  const showWording = wording && (plain || !eventInWording);
  const hiddenLots = glance.lot_count - glance.lots.length;

  return (
    <div className="notice-glance">
      {(glance.kind || glance.compounded) && (
        <div className="notice-glance-tags">
          {glance.kind && <span className={`notice-kind notice-kind-${glance.kind}`}>{GLANCE.kinds[glance.kind]}</span>}
          {glance.compounded && <span className="notice-kind">{GLANCE.compounded}</span>}
        </div>
      )}
      {headline ? <p className="notice-glance-headline">{headline}</p> : <p>{GLANCE.noReason}</p>}
      {detail && <p className="notice-glance-detail">{detail}</p>}
      <p className="notice-glance-scope">
        {GLANCE.scope[glance.scope]}
        {glance.lots.map((lot) => <code key={lot}>{lot}</code>)}
        {hiddenLots > 0 && <span> {GLANCE.moreLots(hiddenLots)}</span>}
      </p>
      {showWording && (
        <p className="notice-glance-wording">
          {GLANCE.regulatorWording} <q>{wording}</q>
        </p>
      )}
    </div>
  );
}
