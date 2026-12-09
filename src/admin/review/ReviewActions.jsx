import { REVIEW } from "../../content/review";

export default function ReviewActions({
  busy,
  approvalDisabled,
  onApprove,
  onReject,
  onClose,
  showClose = false,
}) {
  return (
    <div className="review-actions">
      <div className="review-actions-row">
        <button
          type="button"
          className="review-btn review-btn-approve"
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            onApprove();
          }}
          disabled={busy || approvalDisabled}
        >
          {busy ? REVIEW.busyLabel : REVIEW.approveLabel}
        </button>
        <button
          type="button"
          className="review-btn review-btn-reject"
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            onReject();
          }}
          disabled={busy}
        >
          {busy ? REVIEW.busyLabel : REVIEW.rejectLabel}
        </button>
        {showClose ? (
          <button
            type="button"
            className="review-btn review-btn-close"
            onClick={onClose}
            disabled={busy}
          >
            {REVIEW.closeLabel}
          </button>
        ) : null}
      </div>
    </div>
  );
}
