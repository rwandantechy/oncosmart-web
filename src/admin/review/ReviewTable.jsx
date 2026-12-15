import Icon from "../../components/Icon";
import Skeleton from "../../components/ui/Skeleton";
import { SKELETON_LINES } from "../../config/ui";
import { REVIEW } from "../../content/review";
import { formatDate } from "../../utils/date";
import { withFallback } from "../../utils/text";
import { REVIEW_VIEWS, reviewView } from "./triage";

export default function ReviewTable({
  items,
  loading,
  busyId,
  bulkBusy,
  selectedIds,
  onSelect,
  onOpen,
}) {
  const columns = REVIEW.tableHeadings.length + 2;
  const pageIds = items.filter((item) => item.status !== "screened").map((item) => item.record_id);
  const allSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.has(id));
  const someSelected = pageIds.some((id) => selectedIds.has(id));

  return (
    <div className="recent-table-wrap" aria-busy={loading || bulkBusy}>
      <table className="recent-table review-queue-table">
        <thead>
          <tr>
            <th scope="col" className="review-select-cell">
              <input type="checkbox" aria-label="Select notices on this page"
                checked={allSelected} disabled={loading || bulkBusy || !pageIds.length}
                ref={(input) => { if (input) input.indeterminate = someSelected && !allSelected; }}
                onChange={(event) => onSelect(pageIds, event.target.checked)} />
            </th>
            {REVIEW.tableHeadings.map((heading) => (
              <th key={heading}>{heading}</th>
            ))}
            <th>{REVIEW.actionsHeading}</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const issues = item.validation_errors || [];
            const rowBusy = busyId === item.record_id;
            const view = reviewView(item);
            const namedProduct = item.affected_product?.name || item.product_name;
            return (
              <tr key={item.record_id} className={rowBusy ? "is-busy" : undefined}>
                <td className="review-select-cell">
                  {item.status !== "screened" && (
                    <input type="checkbox" disabled={loading || bulkBusy} checked={selectedIds.has(item.record_id)}
                      aria-label={`Select ${withFallback(namedProduct, REVIEW.missingProduct)}, ${formatDate(item.publish_date)}`}
                      onChange={(event) => onSelect([item.record_id], event.target.checked)} />
                  )}
                </td>
                <td data-label="Publication">{formatDate(item.publish_date)}</td>
                <td className="review-product-cell">
                  <button
                    className="record-title-button"
                    type="button"
                    disabled={bulkBusy}
                    onClick={() => onOpen(item)}
                  >
                    <strong>{withFallback(namedProduct, REVIEW.missingProduct)}</strong>
                    <small>{withFallback(item.reason, REVIEW.missingReason)}</small>
                    {item.matched_inns?.length > 0 && <small>INN · {item.matched_inns.join(", ")}</small>}
                  </button>
                </td>
                <td className="review-issue-cell">
                  <span className="review-status" data-view={view}>{REVIEW_VIEWS[view].label}</span>
                  {issues.length ? (
                    <ul className="review-issue-list">
                      {issues.map((issue) => (
                        <li key={issue}>{REVIEW.issueLabel(issue)}</li>
                      ))}
                    </ul>
                  ) : (
                    view === "evidence" && <span className="review-no-issues">Eligibility decision missing</span>
                  )}
                </td>
                <td data-label="Country">{withFallback(item.source_country, REVIEW.missingCountry)}</td>
                <td data-label="Regulator">{item.source_org}</td>
                <td>
                  <div className="review-row-actions">
                    <button
                      className="review-link"
                      type="button"
                      disabled={bulkBusy}
                      onClick={() => onOpen(item)}
                    >
                      {REVIEW.openRecordLabel} <Icon name="arrowRight" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
          {loading && !items.length && (
            <tr>
              <td colSpan={columns} className="empty-table">
                <Skeleton className="skeleton-table" lines={SKELETON_LINES.table} />
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
