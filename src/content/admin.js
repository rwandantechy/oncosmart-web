import { ANCHORS, ANCHOR_IDS } from "../config/routes";
import { TIMELINE_MONTHS_VISIBLE } from "../config/ui";

export const OVERVIEW = {
  title: "Workspace overview",
  icon: "overview",
  timeline: {
    eyebrow: "Activity",
    title: "Notices by month",
    note: `Last ${TIMELINE_MONTHS_VISIBLE} publication months. Click a bar to filter the table.`,
    chartLabel: "Alerts by publication month",
    footnoteRange: (start, end) => ` records · ${start}–${end}.`,
    footnoteNote: "Publication dates, not collection dates.",
  },
  countries: {
    eyebrow: "Geography",
    title: "Countries named in notices",
    listLabel: "Countries in notices",
    clearFilter: (country) => `Clear ${country}`,
    publishedBy: (regulator) => regulator,
  },
  completeness: {
    eyebrow: "Quality",
    title: "Field completeness",
    note: "Share of imported records that carry each field",
    ratio: (valid, total) => `${valid} / ${total}`,
  },
  categories: {
    eyebrow: "Brief",
    title: "Notice categories",
    downloadLabel: "Download records",
    downloadingLabel: "Preparing file…",
    downloadedLabel: "Downloaded",
    downloadRetryLabel: "Try download again",
    downloadError: "The records could not be downloaded.",
    recordCount: (records) => `${records}`,
  },
  products: {
    eyebrow: "Products",
    title: "Most frequent",
    note: "Click a product to filter published notices",
  },
  scope: {
    id: ANCHOR_IDS.dataScope,
    title: "How to read these notices",
    text:
      "This dashboard describes the notices on file. Publication dates come from the notices. Collection and import dates show when records were added.",
  },
};

export const RECORDS_REVIEW = {
  title: "Published notices",
  filters: {
    regionLabel: "Filter published notices",
    search: { label: "Find a product or issue", placeholder: "e.g. Herceptin or counterfeit" },
    country: { label: "Notice country", anyOption: "All countries" },
    regulator: { label: "Reporting regulator", anyOption: "All regulators" },
    from: { label: "Published from" },
    to: { label: "Published to" },
    clearLabel: "Clear filters",
  },
  updatingLabel: "Updating records…",
  recordCount: (total, filtered) =>
    `${total} record${total === 1 ? "" : "s"} match${filtered ? " these filters" : ""}.`,
  pageRange: (first, last, total) => `${first}–${last} of ${total}`,
  tableHeadings: ["Product and reason", "Regulator and country", "Published"],
  missingReason: "Reason not provided",
  emptyLabel: "No records match these filters.",
  pagination: {
    regionLabel: "Record pages",
    previousLabel: "Previous",
    nextLabel: "Next",
    status: (page, pageCount) => `Page ${page} of ${pageCount}`,
  },
  detail: {
    eyebrow: "ALERT RECORD",
    titleId: "record-detail-title",
    missingTitle: "Untitled alert",
    closeLabel: "Close record details",
    missingReason: "Reason not provided in the imported record.",
    additionalHeading: "Additional source information",
    missingAdditional: "No additional information was imported for this record.",
    sourceLinkLabel: "Open original regulator notice",
    closeButtonLabel: "Close",
  },
  listError: "Filtered records could not be loaded.",
  detailError: "This record could not be opened.",
};

export const RECORD_DETAIL_FIELDS = [
  { label: "Publication date", field: "publish_date", format: "date" },
  { label: "Country value", field: "source_country" },
  { label: "Reporting regulator", field: "source_org" },
  { label: "Manufacturer", field: "manufacturer" },
  { label: "Distributor", field: "distributor" },
  { label: "Collected", field: "scraped_at", format: "dateTime" },
  { label: "Source ID", field: "source_id" },
  { label: "Record ID", field: "record_id" },
];

export const ASSISTANT = {
  title: "Ask",
  icon: "assistant",
  warning: {
    strong: "Imported notices",
    text: "Ask about published notices or, with admin access, the pending review queue.",
    linkLabel: "About these records",
    href: ANCHORS.assistantScope,
  },
  hero: {
    heading: "Ask about the notices on file",
    intro: "Talk through products, regulators, countries, or dates in this workspace.",
  },
  status: {
    checking: "Checking…",
    ready: "Ready to chat",
    snapshot: "Notices only",
    groundedNote: "Grounded in imported records",
    readOnlyNote: "Grounded in imported records",
    availableClass: "available",
    fallbackClass: "fallback",
    checkingClass: "checking",
  },
  welcome: {
    greeting: "What would you like to know?",
    intro: "Ask about a medicine notice, missing evidence, or the steps needed to review it.",
    startersLabel: "Or start with one of these",
  },
  suggestions: [
    "What’s the latest notice on file?",
    "Which regulators show up most often?",
    "Which countries are named in these notices?",
  ],
  reviewSuggestions: [
    "Summarize this notice and why it was flagged for review.",
    "What product or source details should I verify before publishing?",
    "What evidence is missing from this notice?",
  ],
  fallbackSuggestions: [
    "Which products appear most often?",
    "How many notices came from each regulator?",
    "What publication dates do these notices cover?",
  ],
  answer: {
    fromNotices: "Assistant",
    groundedNote: "From notices on file",
    evidenceLabel: "I looked at",
    limitationsLabel: "Keep in mind",
    helpHeading: "You could also ask",
  },
  typingLabel: "Looking through the notices…",
  actions: {
    startOver: "New chat",
    edit: "Edit",
    remove: "Remove",
    stop: "Stop",
    clearDraft: "Clear",
  },
  composer: {
    placeholder: "Ask about a medicine, regulator, country, or date…",
    fieldLabel: "Message the research assistant",
    sendLabel: "Send",
    hint: "Enter to send · Shift+Enter for a new line",
    disclaimer: "Always check the original notice before drawing conclusions.",
  },
  unreachableAnswer: {
    answer: "I couldn’t prepare an answer just now. Please try again.",
    limitations: ["No answer was returned for this question."],
  },
  scope: {
    id: ANCHOR_IDS.assistantScope,
    title: "About these records",
    text:
      "Answers are limited to the notices already on file. They are not clinical advice. They cannot tell you how common a problem is, whether a medicine caused it, or whether a medicine is safe.",
  },
};
