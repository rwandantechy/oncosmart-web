import { ROUTES } from "../../config/routes";
import { FRESHNESS_STATUS } from "../../services/apiContract";
import { formatDate } from "../../utils/date";

function Metric({ label, value }) {
  return <div><dt>{label}</dt><dd>{value ?? "Unavailable"}</dd></div>;
}

export default function DashboardSummary({ data, loading, canReview }) {
  const { summary, dataset, pendingReview } = data;
  const date = (value) => value ? formatDate(value) : "Unavailable";
  const status = dataset?.freshness_status === FRESHNESS_STATUS.historicalSnapshot
    ? "Historical snapshot"
    : dataset?.availability_status;
  const reviewStatus = loading ? "Checking the queue…"
    : pendingReview === null ? "Queue count unavailable"
    : pendingReview === 0 ? "No drafts awaiting review"
    : `${pendingReview.toLocaleString()} ${pendingReview === 1 ? "draft" : "drafts"} awaiting review`;

  return (
    <section className="dashboard-summary" aria-label="Workspace status">
      {canReview && (
        <div className="dashboard-review-task">
          <div>
            <h2>Notice review</h2>
            <p role="status">{reviewStatus}</p>
          </div>
          <a href={ROUTES.adminReview}>Open review queue</a>
        </div>
      )}
      <div className="dashboard-coverage" aria-busy={loading}>
        <dl>
          <Metric label="Public alert records" value={loading ? "…" : summary?.total?.toLocaleString()} />
          <Metric label="Regulators in public alerts" value={loading ? "…" : summary?.regulators?.toLocaleString()} />
          <Metric label="Latest publication" value={loading ? "…" : date(summary?.latest_publication)} />
        </dl>
        <details>
          <summary>Snapshot and coverage details</summary>
          <dl>
            <Metric label="Data status" value={loading ? "…" : status} />
            <Metric label="Earliest publication" value={loading ? "…" : date(summary?.earliest_publication)} />
            <Metric label="Countries named in public alerts" value={loading ? "…" : summary?.countries?.toLocaleString()} />
            <Metric label="Last collection on file" value={loading ? "…" : date(summary?.latest_collection)} />
            <Metric label="Last import" value={loading ? "…" : date(dataset?.imported_at)} />
          </dl>
        </details>
      </div>
    </section>
  );
}
