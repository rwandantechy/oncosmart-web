import { ENDPOINTS } from "./endpoints";
import { request } from "./httpClient";

export function askResearchQuestion(question, { reviewRecordId, ...options } = {}) {
  const body = { question, ...(reviewRecordId && { review_record_id: reviewRecordId }) };
  return request(ENDPOINTS.researchAsk, { method: "POST", body, ...options });
}
