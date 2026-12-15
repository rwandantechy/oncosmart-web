import { useRef, useState } from "react";
import EmptyState from "../components/ui/EmptyState";
import Pagination from "../components/ui/Pagination";
import Skeleton from "../components/ui/Skeleton";
import SiteFooter from "../components/layout/SiteFooter";
import SiteHeader from "../components/layout/SiteHeader";
import { ROUTES } from "../config/routes";
import { PUBLIC_NOTICE_PAGE_SIZE, SKELETON_LINES } from "../config/ui";
import { MAIN_CONTENT_ID } from "../content/states";
import { SourceCoverage } from "../product/MarketAndCoverage";
import MarketRegistrationDrawer from "../product/MarketRegistrationDrawer";
import AlertCard from "./AlertCard";
import LocalRegulatorFinder from "./LocalRegulatorFinder";
import SearchForm from "./SearchForm";
import useAlertSearch from "./useAlertSearch";

const paginationLabels = {
  regionLabel: "Notice pages",
  previousLabel: "Previous",
  nextLabel: "Next",
  status: (page, count) => `Page ${page} of ${count}`,
};

export default function SearchPage() {
  const { filters, page, facets, data, error, loading, apply, reset, retry } = useAlertSearch();
  const resultsHeading = useRef(null);
  const [registration, setRegistration] = useState(null);
  const filtered = Object.values(filters).some(Boolean);
  const total = data?.total ?? 0;
  const pageCount = Math.ceil(total / PUBLIC_NOTICE_PAGE_SIZE);
  const items = data?.items || [];
  const countries = (facets?.countries || []).map(({ country }) => country).filter(Boolean);
  const regulators = facets?.regulators || [...new Set(items.map(({ source_org }) => source_org).filter(Boolean))];
  const heading = filtered ? "Search results" : "Recent notices";

  function showResults(nextFilters, nextPage) {
    apply(nextFilters, nextPage);
    requestAnimationFrame(() => resultsHeading.current?.focus());
  }

  function clearSearch() {
    reset();
    requestAnimationFrame(() => resultsHeading.current?.focus());
  }

  return (
    <>
      <SiteHeader />
      <main id={MAIN_CONTENT_ID} tabIndex={-1} className="container notice-directory">
        <section className="notice-lookup" aria-labelledby="notice-search-heading">
          <h1 id="notice-search-heading">Search oncology medicine alerts</h1>
          <p>Find recalls and safety notices from the regulators covered by EveryDoseMatters.</p>
          <SearchForm key={JSON.stringify(filters)} filters={filters} countries={countries}
            regulators={regulators} onApply={showResults} />
          <LocalRegulatorFinder />
        </section>
        <div className="notice-directory-grid">
          <section className="notice-results" aria-labelledby="notice-results-heading">
            <div className="notice-results-heading">
              <div>
                <h2 id="notice-results-heading" ref={resultsHeading} tabIndex={-1}>{heading}</h2>
                <p className="sr-only" role="status">{loading ? "Loading notices…" : ""}</p>
              </div>
              {filtered && <button className="reset-button" type="button" onClick={clearSearch}>Clear search and filters</button>}
            </div>
            {error && <EmptyState icon="warning" tone="error" title="Notices could not be loaded"
              body="Try again in a moment."
              action={<button type="button" className="secondary-button" onClick={retry}>Try again</button>} />}
            {data && total === 0 && (
              <EmptyState icon="search" tone="idle" title={filtered ? "No notices match this search" : "No notices are available"}
                body={filtered ? "Try the active ingredient or clear some filters. Check with the regulator or supplier to verify a specific pack." : "Check with the regulator or supplier for information about a specific pack."} />
            )}
            {data && total > 0 && !items.length && (
              <EmptyState icon="search" title="This page is no longer available"
                action={<button type="button" className="secondary-button" onClick={() => showResults(filters, 1)}>Go to first page</button>} />
            )}
            <div className="notice-list" aria-busy={loading}>
              {loading
                ? (
                  <>
                    <Skeleton className="notice-card notice-card-placeholder" lines={SKELETON_LINES.card} />
                    <Skeleton className="notice-card notice-card-placeholder" lines={SKELETON_LINES.card} />
                  </>
                )
                : items.map((alert) => <AlertCard key={alert.record_id} alert={alert}
                  onCheckRegistrations={(notice, trigger) => setRegistration({ alert: notice, trigger })} />)}
            </div>
            {items.length > 0 && (
              <Pagination page={page} pageCount={pageCount} onChange={(next) => showResults(filters, next)}
                labels={paginationLabels} />
            )}
          </section>
          <aside className="notice-context" aria-label="Product concerns and source coverage">
            <section className="notice-context-panel">
              <h2>Concerned about a product?</h2>
              <p>Send the pack details to the review team and get directions to the appropriate reporting service.</p>
              <a href={ROUTES.flagConcern}>Flag a product concern</a>
            </section>
            <SourceCoverage />
          </aside>
        </div>
      </main>
      <SiteFooter />
      {registration && <MarketRegistrationDrawer {...registration} showNoticeCheck returnFocusId="notice-results-heading"
        onClose={() => setRegistration(null)} />}
    </>
  );
}
