export const REVIEW_VIEWS = {
  ready: { label: "Ready for review", description: "Eligible product · ready for a source check" },
  evidence: { label: "Needs evidence", description: "Product, source, or eligibility needs checking" },
  unclear: { label: "Scope unclear", description: "Oncology relevance could not be established" },
  excluded: { label: "Out of scope", description: "Excluded by the eligibility rules" },
  all: { label: "All collected" },
};

export function reviewView(record) {
  if (record.oncology_eligibility === "excluded") return "excluded";
  if (record.scope_unclear || record.status === "screened") return "unclear";
  if (record.oncology_eligibility === "eligible" && !record.validation_errors?.length) return "ready";
  return "evidence";
}
