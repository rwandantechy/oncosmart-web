import { ANCHORS } from "../config/routes";

export const REVIEW = {
  title: "Notice review",
  icon: "review",
  compactLabel: "Review",
  warning: {
    strong: "Needs a closer look",
    text: "Open each notice to see the catalog match and source evidence before deciding whether to publish it.",
    linkLabel: "About these records",
    href: ANCHORS.dataScope,
  },
  hero: {
    heading: "Notices waiting for review",
    intro:
      "Open a notice to check the source and product details before deciding whether to publish it.",
  },
  loadError: "The review list could not be loaded. Please try again shortly.",
  actionError: "That action could not be completed. Please try again.",
  saveError: "Those edits could not be saved. Please try again.",
  count: (total) => total === 0
    ? "No notices are waiting."
    : `${total} notice${total === 1 ? "" : "s"} waiting for review.`,
  empty: {
    title: "Nothing waiting",
    body: "New notices awaiting approval will appear here after collection.",
  },
  emptyFiltered: {
    title: "No matches",
    body: "No waiting notices match these filters. Clear filters to see the full queue.",
  },
  emptyGroup: {
    title: "No drafts in this view",
    body: "Choose another view to see the remaining drafts.",
  },
  pagination: {
    regionLabel: "Review pages",
    previousLabel: "Previous",
    nextLabel: "Next",
    status: (page, total) => `Page ${page} of ${total}`,
  },
  filters: {
    regionLabel: "Filter notices waiting for review",
    search: { label: "Find a product or issue", placeholder: "e.g. Azacitidine or sterility" },
    country: { label: "Country value", anyOption: "All countries" },
    regulator: { label: "Reporting regulator", anyOption: "All regulators" },
    from: { label: "Published from" },
    to: { label: "Published to" },
    issue: { label: "Needs attention", anyOption: "All issues" },
    clearLabel: "Clear filters",
  },
  tableHeadings: [
    "Publication",
    "Matched product",
    "Needs attention",
    "Country",
    "Reporting regulator",
  ],
  missingProduct: "Product not named",
  missingReason: "Reason not provided",
  missingCountry: "Country not stated",
  actionsHeading: "Actions",
  approveLabel: "Approve for publication",
  rejectLabel: "Reject",
  editLabel: "Edit",
  saveLabel: "Save changes",
  refreshLabel: "Refresh list",
  busyLabel: "Updating…",
  openRecordLabel: "Open",
  closeLabel: "Close",
  detailEyebrow: "Notice under review",
  issuesHeading: "Needs attention",
  editHeading: "Correct notice fields",
  evidence: {
    heading: "Oncology review evidence",
    missingMatch: "No INN match could be reproduced from the saved product name.",
    instructions:
      "Check the regulator’s product details and confirm that the specific product fits the collection’s scope before approving.",
    recallNumber: (number) => `FDA recall ${number}`,
    fdaFallback: "Open FDA enforcement data (JSON)",
  },
  overviewLinkLabel: "Open notice review",
  overviewNote: (total) =>
    `${total} notice${total === 1 ? "" : "s"} waiting for review after the latest collection.`,
  fields: {
    product_name: "Matched product",
    reason: "Reason",
    source_country: "Country value",
    publish_date: "Publication date",
    manufacturer: "Manufacturer",
    distributor: "Distributor",
    more_info: "Additional source information",
  },
  issueLabels: {
    "missing product_name": "Product name is missing",
    "missing reason": "Reason is missing",
    "missing publish_date": "Publication date is missing",
    "publish_date must match PIPELINE_DATE_PATTERN": "Publication date is not a full calendar date",
    "duplicate record_id": "This notice looks like a duplicate",
    "Add affected-product evidence from the regulator.": "Product evidence missing",
    "No exact verified identity was found for the affected product.": "No catalogue match",
    "The product name and reported active ingredients need reconciliation.": "Product and ingredients need checking",
    "The name matches more than one medicine or presentation.": "Ambiguous product match",
    "The oncology presentation or route needs confirmation.": "Formulation or route needs checking",
    "Direct anticancer use has not been verified in the catalogue.": "Direct anticancer use unverified",
    "Affected-product evidence must come from the original regulator.": "Verify the regulator source",
    "The display name does not agree with the affected product.": "Display name and product differ",
  },
  issueLabel(issue) {
    const reason = issue.replace(/^Oncology eligibility (?:conditional|excluded):\s*/i, "");
    return this.issueLabels[reason] || reason;
  },
  scope: {
    id: "review-scope",
    title: "About these records",
    text:
      "Review the regulator notice and confirm that the recalled product fits the collection’s scope before approving it.",
  },
};
