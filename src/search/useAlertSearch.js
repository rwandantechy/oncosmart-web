import { useEffect, useState } from "react";
import { PUBLIC_NOTICE_PAGE_SIZE } from "../config/ui";
import { getAlertGeo, searchAlerts } from "../services/alertsService";

const EMPTY_FILTERS = { q: "", country: "", regulator: "", from: "", to: "" };

function readLocation() {
  const params = new URLSearchParams(window.location.search);
  const filters = Object.fromEntries(
    Object.keys(EMPTY_FILTERS).map((key) => [key, params.get(key) || ""]),
  );
  const page = Number(params.get("page"));
  return { filters, page: Number.isSafeInteger(page) && page > 0 ? page : 1 };
}

export default function useAlertSearch() {
  const [selection, setSelection] = useState(readLocation);
  const [facets, setFacets] = useState(null);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const restoreLocation = () => setSelection(readLocation());
    window.addEventListener("popstate", restoreLocation);
    return () => window.removeEventListener("popstate", restoreLocation);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    getAlertGeo({ signal: controller.signal })
      .then(setFacets)
      .catch((error) => {
        if (error.name !== "AbortError") setFacets({});
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    searchAlerts({ ...selection, pageSize: PUBLIC_NOTICE_PAGE_SIZE }, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setResult({ selection, data });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setResult({ selection, error });
      });
    return () => controller.abort();
  }, [selection]);

  const current = result?.selection === selection ? result : null;
  const { filters, page } = selection;

  function navigate(values, nextPage = 1) {
    const next = new URL(window.location.href);
    Object.keys(EMPTY_FILTERS).forEach((key) => {
      if (values[key]) next.searchParams.set(key, values[key]);
      else next.searchParams.delete(key);
    });
    if (nextPage > 1) next.searchParams.set("page", nextPage);
    else next.searchParams.delete("page");
    if (next.href !== window.location.href) window.history.pushState(null, "", next);
    setSelection({ filters: values, page: nextPage });
  }

  return {
    filters,
    page,
    facets,
    data: current?.data,
    error: current?.error,
    loading: !current,
    apply: navigate,
    reset: () => navigate(EMPTY_FILTERS),
    retry: () => setSelection({ ...selection }),
  };
}
