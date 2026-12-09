import { useEffect, useState } from "react";
import Icon from "../components/Icon";
import useCountryCatalog from "../hooks/useCountryCatalog";
import { marketResources } from "../services/productService";

const directory = "https://www.who.int/teams/regulation-prequalification/regulation-and-safety/regulatory-convergence-networks/certification-scheme/contacts";

export default function LocalRegulatorFinder() {
  const [open, setOpen] = useState(false);
  const [resources, setResources] = useState(null);
  const [error, setError] = useState(false);
  const [country, setCountry] = useState("");
  const countries = useCountryCatalog(open);

  useEffect(() => {
    if (!open || resources) return;
    const controller = new AbortController();
    setError(false);
    marketResources(controller.signal).then((data) => {
      if (controller.signal.aborted) return;
      if (Array.isArray(data?.markets)) setResources(data);
      else setError(true);
    }).catch(() => {
      if (!controller.signal.aborted) setError(true);
    });
    return () => controller.abort();
  }, [open, resources]);

  const countryName = countries.find(({ code }) => code === country)?.name;
  const market = resources?.markets.find(({ code, name }) => code === country || (!code && name === countryName));

  return (
    <details className="local-medicine-resources" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary><span>Find your medicines regulator</span><Icon name="chevronDown" /></summary>
      <div className="local-market-panel">
        <p>Choose where you are checking the product to find local recall, registration, and reporting links.</p>
        {open && <label className="local-market-field">
          Country or territory
          <select name="local-market" value={country} onChange={(event) => setCountry(event.target.value)}>
            <option value="">Choose a country or territory</option>
            {countries.map(({ code, name }) => <option key={code} value={code}>{name}</option>)}
            <option value="other">Another country or territory</option>
          </select>
        </label>}
        {open && country && !resources && !error && <p role="status">Loading regulator links…</p>}
        <div aria-live="polite">
          {market && <ul>{market.links.map(({ label, url }) => (
            <li key={url}><a href={url} target="_blank" rel="noreferrer">{label}<Icon name="external" /></a></li>
          ))}</ul>}
          {country && (resources || error) && !market && <p>Find your national authority in the directory below.</p>}
        </div>
        <a className="local-directory-link" href={resources?.directory_url || directory} target="_blank" rel="noreferrer">WHO national authority contacts <Icon name="external" /></a>
      </div>
    </details>
  );
}
