import { useState } from "react";
import AdminLayout from "../components/layout/AdminLayout";
import DataScopeNote from "../components/layout/DataScopeNote";
import EmptyState from "../components/ui/EmptyState";
import ErrorBanner from "../components/ui/ErrorBanner";
import IconButton from "../components/ui/IconButton";
import Pagination from "../components/ui/Pagination";
import { ROUTES } from "../config/routes";
import { REVIEW } from "../content/review";
import { WORKSPACE_SECTIONS } from "../content/site";
import RecordDetailDrawer from "./records/RecordDetailDrawer";
import ReviewActions from "./review/ReviewActions";
import ReviewEditForm from "./review/ReviewEditForm";
import ReviewEvidence from "./review/ReviewEvidence";
import ReviewFilters from "./review/ReviewFilters";
import ReviewSummary from "./review/ReviewSummary";
import ReviewTable from "./review/ReviewTable";
import { REVIEW_VIEWS, reviewView } from "./review/triage";
import useReviewQueue from "./review/useReviewQueue";

export default function ReviewPage() {
  const queue = useReviewQueue();
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [dirty, setDirty] = useState(false);
  const [summaryVersion, setSummaryVersion] = useState(0);
  const bulkBusy = Boolean(queue.bulkProgress);

  async function runAction(action, message) {
    const id = selected?.record_id;
    if (!id || queue.busyId) return;
    const ok = await action(id);
    if (ok) {
      setSelected(null);
      setFeedback(message);
    }
  }

  async function saveEdits(fields) {
    if (!selected?.record_id || queue.busyId) return;
    const updated = await queue.save(selected.record_id, fields);
    if (updated) {
      setSelected(updated);
      setSummaryVersion((version) => version + 1);
      setDirty(false);
    }
  }

  async function rejectSelected() {
    const count = queue.selectedIds.size;
    if (!count || !window.confirm(`Reject ${count} selected ${count === 1 ? "notice" : "notices"}?`)) return;
    setFeedback("");
    const rejected = await queue.rejectSelected();
    if (rejected) setFeedback(`${rejected} ${rejected === 1 ? "notice" : "notices"} rejected.`);
  }

  const emptyCopy = queue.hasFilters ? REVIEW.emptyFiltered : queue.queueTotal ? REVIEW.emptyGroup : REVIEW.empty;
  const showEmpty = !queue.loading && !queue.error && queue.total === 0;

  return (
    <AdminLayout
      active={WORKSPACE_SECTIONS.review}
      icon={REVIEW.icon}
      title={REVIEW.title}
    >
      {!selected && <ErrorBanner message={queue.error} />}
      <p className={feedback ? "review-feedback" : "sr-only"} role="status">{feedback}</p>
      <section className="review-page">
        <div className="review-hero">
          <div>
            <h2 id="review-queue-heading" tabIndex={-1}>{REVIEW.hero.heading}</h2>
            <p>{REVIEW.hero.intro}</p>
          </div>
          <div className="review-hero-meta">
            <p className="review-count" aria-live="polite">
              {queue.loading
                ? REVIEW.busyLabel
                : REVIEW.count(queue.activeTotal)}
            </p>
            <IconButton
              name="restart"
              label={REVIEW.refreshLabel}
              onClick={() => queue.reload()}
              disabled={queue.loading || Boolean(queue.busyId) || bulkBusy}
              showLabel
            />
          </div>
        </div>
        {!queue.loading && queue.queueTotal > 0 && (
          <div className="review-triage" role="group" aria-label="Review queue views">
            {Object.entries(REVIEW_VIEWS).map(([key, { label, description }]) => (
              <button key={key} type="button" className="review-triage-card" data-view={key}
                aria-pressed={queue.view === key} disabled={bulkBusy} onClick={() => queue.selectView(key)}>
                <span className="review-triage-label">{label} <strong>{queue.counts[key]}</strong></span>
                {description && <small>{description}</small>}
              </button>
            ))}
          </div>
        )}
        {queue.queueTotal > 0 || queue.hasFilters ? (
          <fieldset disabled={bulkBusy} className="review-filter-controls">
            <ReviewFilters
              filters={queue.filters}
              countries={queue.countries}
              regulators={queue.regulators}
              issues={queue.issues}
              hasFilters={queue.hasFilters}
              onChange={queue.updateFilter}
              onClear={queue.clearFilters}
            />
          </fieldset>
        ) : null}
        {!queue.loading && queue.selectableTotal > 0 && (
          <div className="review-bulk-controls" role="group" aria-label="Bulk review actions">
            <p role="status">
              {bulkBusy
                ? `Processed ${queue.bulkProgress.completed} of ${queue.bulkProgress.total} selected notices…`
                : `${queue.selectedIds.size} selected`}
            </p>
            {queue.selectableTotal > 1 && (
              <button type="button" className="secondary-button" onClick={queue.selectFiltered}
                disabled={bulkBusy || queue.selectedIds.size === queue.selectableTotal}>
                Select all {queue.selectableTotal} in this view
              </button>
            )}
            {queue.selectedIds.size > 0 && (
              <>
                <button type="button" className="secondary-button" disabled={bulkBusy}
                  onClick={queue.clearSelection}>Clear selection</button>
                <button type="button" className="review-btn review-btn-reject"
                  disabled={bulkBusy || Boolean(queue.busyId)} onClick={rejectSelected}>
                  Reject selected
                </button>
              </>
            )}
          </div>
        )}
        {showEmpty ? (
          <EmptyState icon="check" title={emptyCopy.title} body={emptyCopy.body} />
        ) : (
          <ReviewTable
            items={queue.items}
            loading={queue.loading}
            busyId={queue.busyId}
            bulkBusy={bulkBusy}
            selectedIds={queue.selectedIds}
            onSelect={queue.selectNotices}
            onOpen={(record) => { setDirty(false); setFeedback(""); setSelected(record); }}
          />
        )}
        <Pagination page={queue.page} pageCount={queue.pageCount} onChange={queue.setPage} labels={REVIEW.pagination} />
      </section>
      <DataScopeNote {...REVIEW.scope} />
      {selected ? (
        <RecordDetailDrawer
          record={selected}
          eyebrow={REVIEW.detailEyebrow}
          issues={(selected.validation_errors || []).map((issue) => REVIEW.issueLabel(issue))}
          issuesHeading={REVIEW.issuesHeading}
          onClose={() => { if (!queue.busyId) setSelected(null); }}
          overview={<ReviewSummary key={`${selected.record_id}-${summaryVersion}`} record={selected} />}
          reviewEvidence={<ReviewEvidence record={selected} />}
          actions={
            selected.status === "screened" ? null : <>
              <ErrorBanner message={queue.error} />
              <a className="secondary-button" href={`${ROUTES.adminAssistant}?${new URLSearchParams({ review: selected.record_id })}`}>
                Ask about this notice
              </a>
              <details className="review-edit-disclosure">
                <summary>{REVIEW.editHeading}</summary>
                <ReviewEditForm record={selected} busy={Boolean(queue.busyId)} onSave={saveEdits} onDirtyChange={setDirty} />
              </details>
              {dirty && <p>Save your changes before approving this notice.</p>}
              <ReviewActions
                busy={Boolean(queue.busyId)}
                approvalDisabled={dirty || reviewView(selected) !== "ready"}
                showClose
                onApprove={() => runAction(queue.approve, "Notice approved.")}
                onReject={() => runAction(queue.reject, "Notice rejected.")}
                onClose={() => setSelected(null)}
              />
            </>
          }
        />
      ) : null}
    </AdminLayout>
  );
}
