import { useEffect, useRef, useState } from "react";
import LocalRegulatorFinder from "../search/LocalRegulatorFinder";
import { REGISTRY_RESULT_LIMIT, searchRegistry } from "../services/registryLookup";

const DATABASES = {
  CA: { name: "Canada · Health Canada", label: "Brand name or DIN", url: "https://health-products.canada.ca/dpd-bdpp/" },
  US: { name: "United States · Drugs@FDA", label: "Brand name or active ingredient", url: "https://www.fda.gov/drugsatfda" },
};

export default function RegistryLookup({ productName }) {
  const [market, setMarket] = useState("CA");
  const [query, setQuery] = useState(() => (productName || "").slice(0, 100));
  const [view, setView] = useState(null);
  const current = useRef(null);
  const database = DATABASES[market];

  useEffect(() => () => current.current?.abort(), []);

  function clearSearch() {
    current.current?.abort();
    setView(null);
  }

  async function search(event) {
    event.preventDefault();
    current.current?.abort();
    const controller = new AbortController();
    current.current = controller;
    setView({ loading: true });
    try {
      const results = await searchRegistry(market, query, controller.signal);
      if (!controller.signal.aborted) setView({ results });
    } catch (error) {
      if (!controller.signal.aborted) {
        setView({ error: error instanceof TypeError
          ? "Search unavailable. Open the official database below to try there."
          : error.message });
      }
    }
  }

  return (
    <section className="registry-lookup" aria-label="Search an official medicine database">
      <h4>Search a regulator database</h4>
      <p>Compare the exact product and pack in the official entry. Search results alone do not establish a match to the notice.</p>
      <form onSubmit={search} className="registry-lookup-form">
        <label>
          Database
          <select value={market} onChange={(event) => {
            setMarket(event.target.value);
            clearSearch();
          }}>
            {Object.entries(DATABASES).map(([code, { name }]) => <option key={code} value={code}>{name}</option>)}
          </select>
        </label>
        <label>
          {database.label}
          <input type="search" value={query} required minLength={2} maxLength={100} onChange={(event) => {
            setQuery(event.target.value);
            clearSearch();
          }} />
        </label>
        <button type="submit" className="secondary-button">{view?.loading ? "Searching…" : "Search database"}</button>
      </form>
      <div aria-live="polite">
        {view?.error && <p role="alert">{view.error}</p>}
        {view?.results?.length === 0 && <p>No matching entries returned. Try the local brand or search the database directly.</p>}
        {view?.results?.length > 0 && (
          <>
            <h5>Database results</h5>
            {view.results.length === REGISTRY_RESULT_LIMIT && <p>Showing up to {REGISTRY_RESULT_LIMIT} entries. Refine the name or open the database for more.</p>}
            <ul className="public-evidence-list">
              {view.results.map((row) => (
                <li key={row.id}>
                  <a href={row.url} target="_blank" rel="noreferrer">{row.name} · {row.identifier}</a>
                  {row.details && <small>{row.details}</small>}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      <a href={database.url} target="_blank" rel="noreferrer">Open the official database</a>
      <LocalRegulatorFinder />
    </section>
  );
}
