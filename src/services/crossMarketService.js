import { ENDPOINTS } from "./endpoints";
import { request, withQuery } from "./httpClient";

export const getCandidates = (recordId, includeSameMarket, signal) =>
  request(
    withQuery(ENDPOINTS.crossMarketCandidates(recordId), includeSameMarket ? { include_same_market: "true" } : {}),
    { signal },
  );

export const readNotice = (recordId) =>
  request(ENDPOINTS.crossMarketExtraction(recordId), { method: "POST" });

export const saveAssessment = (recordId, body) =>
  request(ENDPOINTS.crossMarketAssessment(recordId), { method: "PUT", body });

export const saveLinkReview = (recordId, otherId, body) =>
  request(ENDPOINTS.crossMarketLink(recordId, otherId), { method: "PUT", body });

export const findLot = (lot) => request(withQuery(ENDPOINTS.crossMarketLots, { lot }));
