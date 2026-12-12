import { useEffect, useRef } from "react";
import Icon from "../../components/Icon";
import Skeleton from "../../components/ui/Skeleton";
import { SKELETON_LINES } from "../../config/ui";
import { RECORDS_REVIEW, RECORD_DETAIL_FIELDS } from "../../content/admin";
import { ENDPOINTS } from "../../services/endpoints";
import { apiUrl } from "../../services/httpClient";
import { DATE_FORMATTERS } from "../../utils/date";
import { withFallback } from "../../utils/text";

const { detail: DETAIL_COPY } = RECORDS_REVIEW;

function fieldValue(record, field) {
  const value = record[field.field];
  return field.format ? DATE_FORMATTERS[field.format](value) : value;
}

export default function RecordDetailDrawer({
  record,
  loading,
  onClose,
  eyebrow = DETAIL_COPY.eyebrow,
  issues,
  issuesHeading,
  overview,
  reviewEvidence,
  actions,
}) {
  const dialogRef = useRef(null);
  const sourceUrl = record.source_recall_number
    ? apiUrl(ENDPOINTS.fdaRecallSource(record.source_recall_number))
    : record.source_url;
  useEffect(() => {
    const dialog = dialogRef.current;
    const trigger = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
      else document.getElementById("review-queue-heading")?.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="record-detail-backdrop"
      aria-labelledby={DETAIL_COPY.titleId}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="record-detail">
        <div className="record-detail-header">
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <h2 id={DETAIL_COPY.titleId}>
              {withFallback(record.product_name, DETAIL_COPY.missingTitle)}
            </h2>
          </div>
          <button
            className="detail-close"
            type="button"
            onClick={onClose}
            aria-label={DETAIL_COPY.closeLabel}
          >
            <Icon name="close" />
          </button>
        </div>
        {loading ? (
          <Skeleton lines={SKELETON_LINES.panel} />
        ) : (
          <>
            {overview}
            <p className="detail-reason">
              {withFallback(record.reason, DETAIL_COPY.missingReason)}
            </p>
            {issues?.length ? (
              <div className="detail-section detail-issues">
                <h3>{issuesHeading}</h3>
                <ul className="review-issue-list">
                  {issues.map((issue) => (
                    <li key={issue}>{issue}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            {reviewEvidence}
            <dl className="detail-grid">
              {RECORD_DETAIL_FIELDS.map((field) => (
                <div className="detail-field" key={field.label}>
                  <dt>{field.label}</dt>
                  <dd>{withFallback(fieldValue(record, field))}</dd>
                </div>
              ))}
            </dl>
            <div className="detail-section">
              <h3>{DETAIL_COPY.additionalHeading}</h3>
              <p>{withFallback(record.more_info, DETAIL_COPY.missingAdditional)}</p>
            </div>
            <div className="detail-actions">
              {sourceUrl ? (
                <a
                  className="primary-source-link"
                  href={sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {DETAIL_COPY.sourceLinkLabel} <Icon name="arrowRight" />
                </a>
              ) : null}
              {!actions ? (
                <button type="button" onClick={onClose}>
                  {DETAIL_COPY.closeButtonLabel}
                </button>
              ) : null}
            </div>
            {actions ? <div className="detail-actions">{actions}</div> : null}
          </>
        )}
      </div>
    </dialog>
  );
}
