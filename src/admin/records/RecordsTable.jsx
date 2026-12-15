import Skeleton from "../../components/ui/Skeleton";
import { SKELETON_LINES } from "../../config/ui";
import { RECORDS_REVIEW } from "../../content/admin";
import { formatDate } from "../../utils/date";
import { regulatorLabel, withFallback } from "../../utils/text";

export default function RecordsTable({ records, loading, onOpen, onCheckRegistrations }) {
  const columns = RECORDS_REVIEW.tableHeadings.length;

  return (
    <div className="recent-table-wrap" aria-busy={loading}>
      <table className="recent-table dashboard-records-table">
        <thead>
          <tr>
            {RECORDS_REVIEW.tableHeadings.map((heading) => (
              <th key={heading} scope="col">{heading}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {records.map((item) => (
            <tr key={item.record_id}>
              <td>
                <button
                  className="record-title-button"
                  type="button"
                  onClick={() => onOpen(item.record_id)}
                >
                  <strong>{withFallback(item.product_name)}</strong>
                  <small>{withFallback(item.reason, RECORDS_REVIEW.missingReason)}</small>
                </button>
                <button type="button" className="record-registration-action" aria-haspopup="dialog"
                  aria-label={`Check market registrations for ${withFallback(item.product_name)}`}
                  onClick={(event) => onCheckRegistrations(item, event.currentTarget)}>
                  Check market registrations
                </button>
              </td>
              <td>
                <strong>{regulatorLabel(item.source_org, "Regulator unavailable")}</strong>
                {item.source_country && <small>{item.source_country}</small>}
              </td>
              <td>{formatDate(item.publish_date)}</td>
            </tr>
          ))}
          {loading && !records.length && (
            <tr>
              <td colSpan={columns} className="empty-table">
                <Skeleton className="skeleton-table" lines={SKELETON_LINES.table} />
              </td>
            </tr>
          )}
          {!loading && !records.length && (
            <tr>
              <td colSpan={columns} className="empty-table">
                {RECORDS_REVIEW.emptyLabel}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
