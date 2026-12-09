import { request, requestFile, withQuery } from "./httpClient";

const admin = "/api/admin/product";
const notice = (id) => `${admin}/alerts/${encodeURIComponent(id)}`;
const concern = (reference) => `${admin}/concerns/${encodeURIComponent(reference)}`;
const write = (path, method, body) => request(path, { method, body });

export const coverage = (signal) => request("/api/coverage", { signal });
export const marketResources = (signal) => request("/api/market-resources", { signal, anonymous: true });
export const getCountryCatalog = () => request("/api/countries", { anonymous: true });
export const marketMatches = (id, signal) =>
  request(`/api/alerts/${encodeURIComponent(id)}/registrations`, { signal });
export const submitConcern = (body) => request("/api/concerns", { method: "POST", body, anonymous: true });
export const saveReporter = (reference, body) =>
  request(`/api/concerns/${encodeURIComponent(reference)}/profile`, { method: "POST", body, anonymous: true });

export const downloadMedWatchForm = (reference, receipt) =>
  requestFile(`/api/concerns/${encodeURIComponent(reference)}/medwatch`, {
    anonymous: true, body: { receipt },
    defaultError: "The MedWatch PDF could not be prepared. Use the product summary or try again.",
  });

export const list = (kind, offset = 0) => request(withQuery(`${admin}/${kind}`, { offset }));
export const findNotices = (q) => request(withQuery("/api/alerts", { q, page_size: 20 }));
export const saveRegistration = (body) => write(`${admin}/registrations`, "PUT", body);
export const confirmMatch = (id, body) => write(`${notice(id)}/registrations`, "PUT", body);
export const removeMatch = (id) => write(`${admin}/matches/${encodeURIComponent(id)}`, "DELETE");
export const correctNotice = (id) => write(`${notice(id)}/correction`, "POST");
export const withdrawNotice = (id, reason) => write(`${notice(id)}/withdraw`, "POST", { reason });
export const recentPublicationHistory = () => request(`${admin}/publication/history`);
export const publicationHistory = (id) => request(`${notice(id)}/history`);
export const reviewConcern = (reference, body) => write(concern(reference), "PATCH", body);
export const concernPhoto = (reference, index, signal) => requestFile(`${concern(reference)}/photos/${index}`, { signal });
export const saveAgreement = (id, body) => id
  ? write(`${admin}/partners/${encodeURIComponent(id)}`, "PUT", body)
  : write(`${admin}/partners`, "POST", body);
