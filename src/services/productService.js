import { request, requestFile, withQuery } from "./httpClient";

const admin = "/api/admin/product";
const concern = (reference) => `${admin}/concerns/${encodeURIComponent(reference)}`;
const write = (path, method, body) => request(path, { method, body });

export const coverage = (signal) => request("/api/coverage", { signal, anonymous: true });
export const marketResources = (signal) => request("/api/market-resources", { signal, anonymous: true });
export const getCountryCatalog = () => request("/api/countries", { anonymous: true });
export const marketMatches = (id, signal) =>
  request(`/api/alerts/${encodeURIComponent(id)}/registrations`, { signal, anonymous: true });
export const searchSavedRegistrations = (country, q, signal) =>
  request(withQuery(`${admin}/registrations/search`, { country, q }), { signal });
export const saveMarketRegistration = (body) =>
  write(withQuery(`${admin}/registrations`, { preserve_existing: "true" }), "PUT", body);
export const confirmMarketRegistration = (id, body) =>
  write(`${admin}/alerts/${encodeURIComponent(id)}/registrations`, "PUT", body);
export const submitConcern = (body) => request("/api/concerns", { method: "POST", body, anonymous: true });
export const saveReporter = (reference, body) =>
  request(`/api/concerns/${encodeURIComponent(reference)}/profile`, { method: "POST", body, anonymous: true });

export const downloadMedWatchForm = (reference, receipt) =>
  requestFile(`/api/concerns/${encodeURIComponent(reference)}/medwatch`, {
    anonymous: true, body: { receipt },
    defaultError: "The MedWatch PDF could not be prepared. Use the product summary or try again.",
  });

export const listConcerns = (offset = 0) => request(withQuery(`${admin}/concerns`, { offset }));
export const reviewConcern = (reference, body) => write(concern(reference), "PATCH", body);
export const concernPhoto = (reference, index, signal) => requestFile(`${concern(reference)}/photos/${index}`, { signal });
