import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import Pagination from "../components/ui/Pagination";
import { RECORDS_REVIEW } from "../content/admin";
import MarketRegistrationDrawer from "../product/MarketRegistrationDrawer";
import { uniqueValues } from "../utils/text";
import RecordDetailDrawer from "./records/RecordDetailDrawer";
import RecordsExport from "./records/RecordsExport";
import RecordsFilters from "./records/RecordsFilters";
import RecordsTable from "./records/RecordsTable";
import useRecordsReview from "./records/useRecordsReview";

const RecordsReview = forwardRef(function RecordsReview({ sources, onError }, ref) {
  const shellRef = useRef(null);
  const [registration, setRegistration] = useState(null);
  const review = useRecordsReview({ onError });

  useImperativeHandle(
    ref,
    () => ({
      applyFilters(patch) {
        review.applyFilters(patch);
        shellRef.current?.focus();
      },
    }),
    [review.applyFilters],
  );

  return (
    <section className="dashboard-records" aria-labelledby="dashboard-records-title">
      <header className="dashboard-records-header">
        <h2 ref={shellRef} id="dashboard-records-title" tabIndex={-1}>{RECORDS_REVIEW.title}</h2>
        <RecordsExport />
      </header>
      <div className="dashboard-records-body">
        <RecordsFilters
          filters={review.filters}
          countries={uniqueValues(sources, "country_in_source_record")}
          regulators={uniqueValues(sources, "reporting_regulator")}
          hasFilters={review.hasFilters}
          onChange={review.updateFilter}
          onClear={review.clearFilters}
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-[0.8rem] text-text-table" aria-live="polite">
            {review.loading
              ? RECORDS_REVIEW.updatingLabel
              : RECORDS_REVIEW.recordCount(review.total, review.hasFilters)}
          </div>
          {review.total > 0 ? (
            <span className="text-[0.75rem] text-muted">
              {RECORDS_REVIEW.pageRange(review.firstRecord, review.lastRecord, review.total)}
            </span>
          ) : null}
        </div>
        <RecordsTable
          records={review.records}
          loading={review.loading}
          onOpen={review.openRecord}
          onCheckRegistrations={(alert, trigger) => setRegistration({ alert, trigger })}
        />
        <Pagination
          page={review.page}
          pageCount={review.pageCount}
          onChange={review.setPage}
          labels={RECORDS_REVIEW.pagination}
        />
      </div>
      {review.selectedRecord ? (
        <RecordDetailDrawer
          record={review.selectedRecord}
          loading={review.detailLoading}
          onClose={review.closeRecord}
        />
      ) : null}
      {registration && <MarketRegistrationDrawer {...registration} returnFocusId="dashboard-records-title"
        onClose={() => setRegistration(null)} />}
    </section>
  );
});

export default RecordsReview;
