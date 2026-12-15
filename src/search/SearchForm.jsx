import { useRef, useState } from "react";
import Icon from "../components/Icon";
import { regulatorLabel } from "../utils/text";

function FilterSelect({ name, label, options, value, onChange, format = (value) => value }) {
  const values = [...new Set([...options, ...(value ? [value] : [])])].sort();
  return (
    <label>
      {label}
      <select name={name} value={value} onChange={onChange}>
        <option value="">Any</option>
        {values.map((option) => <option key={option} value={option}>{format(option)}</option>)}
      </select>
    </label>
  );
}

export default function SearchForm({ filters, countries, regulators, onApply }) {
  const [draft, setDraft] = useState(filters);
  const filterPanel = useRef(null);
  const activeFilters = [filters.country, filters.regulator, filters.from, filters.to].filter(Boolean).length;

  function update(event) {
    const { name, value } = event.target;
    setDraft((current) => ({ ...current, [name]: value }));
  }

  return (
    <form className="notice-search-form" role="search" onInvalidCapture={(event) => {
      if (filterPanel.current?.contains(event.target)) filterPanel.current.open = true;
    }} onSubmit={(event) => {
      event.preventDefault();
      onApply({ ...draft, q: draft.q.trim() });
    }}>
      <label htmlFor="medicine">Medicine name or active ingredient</label>
      <div className="search-box">
        <div className="notice-search-input">
          <Icon name="search" />
          <input id="medicine" name="q" type="search" value={draft.q} onChange={update}
            placeholder="e.g. Herceptin or trastuzumab" maxLength={100} />
        </div>
        <button className="search-button" type="submit">Search notices</button>
      </div>
      <details ref={filterPanel} className="notice-filters" open={activeFilters > 0 || undefined}>
        <summary>
          <span>Filter by country, regulator or date</span>
          {activeFilters > 0 && <span className="active-filter-count">{activeFilters} active</span>}
          <Icon name="chevronDown" />
        </summary>
        <div className="notice-filter-panel">
          <div className="notice-filter-fields">
            <FilterSelect name="country" label="Notice country" value={draft.country}
              options={countries} onChange={update} />
            <FilterSelect name="regulator" label="Regulator" value={draft.regulator}
              options={regulators} onChange={update} format={regulatorLabel} />
            <label>Published from<input type="date" name="from" value={draft.from} onChange={update} max={draft.to || undefined} /></label>
            <label>Published through<input type="date" name="to" value={draft.to} onChange={update} min={draft.from || undefined} /></label>
          </div>
          <button className="secondary-button" type="submit">Apply filters</button>
        </div>
      </details>
    </form>
  );
}
