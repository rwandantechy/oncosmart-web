import { RECORDS_REVIEW } from "../../content/admin";

const { filters: COPY } = RECORDS_REVIEW;

export default function RecordsFilters({ filters, countries, regulators, hasFilters, onChange, onClear }) {
  const extraCount = [filters.country, filters.regulator, filters.from, filters.to].filter(Boolean).length;

  return (
    <div className="dashboard-record-filters" role="group" aria-label={COPY.regionLabel}>
      <div className="dashboard-record-search">
        <label>
          {COPY.search.label}
          <input type="search" value={filters.q} maxLength={100}
            onChange={(event) => onChange("q", event.target.value)} placeholder={COPY.search.placeholder} />
        </label>
        {hasFilters && <button className="clear-filters" type="button" onClick={onClear}>{COPY.clearLabel}</button>}
      </div>
      <details open={extraCount > 0 || undefined}>
        <summary>{extraCount ? `Filters (${extraCount} applied)` : "Filter by country, regulator or date"}</summary>
        <div className="dashboard-record-filter-fields">
          <label>
            {COPY.country.label}
            <select value={filters.country} onChange={(event) => onChange("country", event.target.value)}>
              <option value="">{COPY.country.anyOption}</option>
              {countries.map((country) => <option key={country} value={country}>{country}</option>)}
            </select>
          </label>
          <label>
            {COPY.regulator.label}
            <select value={filters.regulator} onChange={(event) => onChange("regulator", event.target.value)}>
              <option value="">{COPY.regulator.anyOption}</option>
              {regulators.map((regulator) => <option key={regulator} value={regulator}>{regulator}</option>)}
            </select>
          </label>
          <label>{COPY.from.label}<input type="date" value={filters.from}
            max={filters.to || undefined} onChange={(event) => onChange("from", event.target.value)} /></label>
          <label>{COPY.to.label}<input type="date" value={filters.to}
            min={filters.from || undefined} onChange={(event) => onChange("to", event.target.value)} /></label>
        </div>
      </details>
    </div>
  );
}
