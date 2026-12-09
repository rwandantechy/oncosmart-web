import { useEffect, useState } from "react";
import { ISO_COUNTRY_CODES } from "../config/countryCodes";
import { getCountryCatalog } from "../services/productService";

const displayNames = typeof Intl.DisplayNames === "function"
  ? new Intl.DisplayNames(["en"], { type: "region", fallback: "none" })
  : null;

function mergeCatalog(entries) {
  const countries = new Map(ISO_COUNTRY_CODES.map((code) => [code, displayNames?.of(code) || code]));
  for (const { code, name } of entries) {
    if (typeof code === "string" && /^[A-Z]{2}$/.test(code) && typeof name === "string" && name.trim()) {
      countries.set(code, name.trim());
    }
  }
  return Array.from(countries, ([code, name]) => ({ code, name }))
    .sort((first, second) => first.name.localeCompare(second.name, "en"));
}

const localCatalog = mergeCatalog([]);
let cachedCatalog = null;
let pendingRequest = null;

function loadCatalog() {
  if (cachedCatalog) return Promise.resolve(cachedCatalog);
  if (!pendingRequest) {
    pendingRequest = getCountryCatalog().then((data) => {
      if (!Array.isArray(data?.countries) || !data.countries.length) return localCatalog;
      cachedCatalog = mergeCatalog(data.countries);
      return cachedCatalog;
    }).catch(() => localCatalog).finally(() => { pendingRequest = null; });
  }
  return pendingRequest;
}

export default function useCountryCatalog(enabled = true) {
  const [countries, setCountries] = useState(cachedCatalog || localCatalog);
  useEffect(() => {
    if (!enabled) return;
    let current = true;
    loadCatalog().then((catalog) => { if (current) setCountries(catalog); });
    return () => { current = false; };
  }, [enabled]);
  return countries;
}
