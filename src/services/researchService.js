import { ENDPOINTS } from "./endpoints";
import { request } from "./httpClient";

export function askResearchQuestion(question, { reviewRecordId, history, ...options } = {}) {
  const body = { question, ...(reviewRecordId && { review_record_id: reviewRecordId, history }) };
  return request(ENDPOINTS.researchAsk, { method: "POST", body, ...options });
}
