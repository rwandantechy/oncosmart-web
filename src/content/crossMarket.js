const SMALL_WORDS = new Set(["of", "and", "the"]);

/** "united states" → "United States"; the API keeps jurisdictions lower case for matching. */
export function marketLabel(market) {
  return String(market || "")
    .split(" ")
    .map((word, index) => (index && SMALL_WORDS.has(word) ? word : word.charAt(0).toUpperCase() + word.slice(1)))
    .join(" ");
}

export const CROSS_MARKET = {
  title: "Cross-market review",
  hero: {
    heading: "Check registrations in other markets",
    intro:
      "Choose a published notice to verify registrations in other markets. Review what it affects, decide what kind of notice it is, then compare related regulator notices that share a lot code or named firm for the same medicine. Every decision is yours: the system proposes, it never concludes.",
  },
  picker: {
    heading: "Published notices",
    searchLabel: "Search notices",
    searchPlaceholder: "Medicine, brand or reason",
    searchButton: "Search",
    loading: "Loading notices…",
    empty: "No published notices match this search.",
    error: "Published notices could not be loaded. Please try again.",
  },
  lots: {
    heading: "Find a lot code",
    intro: "Every published notice that names this lot or batch code.",
    label: "Lot or batch code",
    button: "Find",
    none: (lot) => `No published notice names ${lot}.`,
    invalid: "Enter a lot code with at least one digit.",
    error: "The lot search could not be completed. Please try again.",
    count: (lot, total) => `${total} notice${total === 1 ? "" : "s"} name ${lot}.`,
  },
  empty: {
    title: "Choose a notice",
    body: "Select a published notice to check registrations and review its cross-market evidence.",
  },
  loadError: "This notice's cross-market evidence could not be loaded. Please try again.",
  storeUnavailable:
    "Decisions cannot be saved or shown right now because the review store is unavailable. The evidence below is still accurate.",
  sourceLink: "Open the official notice",
  ingredientsLabel: "Active ingredients",
  noIngredient:
    "No catalogue ingredient was recognised, so this notice cannot be linked to others yet.",
  reading: {
    heading: "1. What the notice affects",
    ruleHeading: "Read from the saved notice text",
    ruleNote: "Lot codes and firms found by fixed rules. Firms named without a label are not found here.",
    lotsLabel: "Lot or batch codes",
    companiesLabel: "Named firms",
    noLots: "No lot code was found in the saved text.",
    noCompanies: "No labelled firm was found in the saved text.",
    lotSource: { structured: "reviewed", notice_text: "from text" },
    aiButton: "Read the notice with AI",
    aiBusy: "Reading the notice…",
    aiHeading: "AI reading, checked against the source",
    aiNote:
      "Each value below was quoted from the source and the quote was found there. Anything the model claimed without that support is listed separately.",
    aiDisabled: "AI reading is turned off in this environment. Only the rule-based reading is available.",
    aiError: "The notice could not be read. Please try again.",
    sourceScope: {
      official_source: "Read from the official regulator page.",
      excerpt: "Read from the first part of the official regulator page only.",
      saved_record: "The official page could not be fetched, so only the saved notice text was read.",
    },
    fields: {
      generic_names: "Active ingredients",
      strength: "Strength",
      dosage_form: "Dosage form",
      pack: "Pack",
      product_codes: "Product codes",
      lots: "Lots",
      companies: "Firms",
      distribution: "Distribution stated",
    },
    noProducts: "The AI reading found no product it could support with a quote.",
    rejectedHeading: (count) => `${count} unsupported claim${count === 1 ? "" : "s"} discarded`,
    hintsHeading: "Wording that suggests a kind of notice",
    scopeHint: (phrase) => `The notice says “${phrase}”.`,
  },
  assessment: {
    heading: "2. What kind of notice is it?",
    intro:
      "The kind of notice decides which cross-market questions make sense. A compounded product has no registration anywhere; a counterfeit is not the genuine product.",
    typeLabel: "Kind of notice",
    scopeLabel: "Recall scope",
    noteLabel: "Reviewer note",
    save: "Save assessment",
    saving: "Saving…",
    saved: "Assessment saved.",
    error: "The assessment could not be saved. Please try again.",
    by: (who, when) => `Saved by ${who} on ${when}.`,
    outdated: "The notice has changed since this assessment. Check it again and save.",
    aiSuggests: (type) => `The AI reading suggests: ${type}.`,
    questionsHeading: "Questions this notice can answer",
  },
  noticeTypes: {
    unclear: "Not decided yet",
    quality_defect: "Quality defect",
    labelling: "Labelling error",
    counterfeit: "Counterfeit or falsified",
    compounded: "Compounded product",
    unauthorised: "Product without authorisation",
    safety_communication: "Safety communication",
  },
  scopes: {
    unclear: "Unclear",
    listed_lots: "Listed lots only",
    all_lots: "All lots",
  },
  roles: {
    manufacturer: "Manufacturer",
    manufactured_for: "Made for",
    marketing_authorisation_holder: "Authorisation holder",
    distributor: "Distributor",
    packager: "Packager",
    compounder: "Compounder",
    recalling_firm: "Recalling firm",
  },
  questions: {
    registered_elsewhere: "Is the product registered in other markets?",
    same_presentation: "Is the same presentation sold there?",
    lot_elsewhere: "Did the affected lots reach other markets?",
    local_action: "Did other regulators act?",
  },
  questionStatus: {
    applies: "Applies",
    not_applicable: "Does not apply",
    different_meaning: "Means something else",
    needs_review: "Needs review",
  },
  candidates: {
    heading: "3. Other notices that may concern the same product",
    intro:
      "Each notice below shares an active ingredient and a lot code or a named firm with this one. Sharing an ingredient alone is never shown.",
    sameMarketToggle: "Include notices from the same regulator",
    checked: (notices, markets) =>
      `Checked ${notices} published notices from ${markets.length} jurisdiction${markets.length === 1 ? "" : "s"}: ${markets.map(marketLabel).join(", ")}.`,
    none:
      "No other published notice shares a lot code or a named firm for this medicine. This does not mean the product is absent elsewhere: only notices we collect are checked.",
    basis: { lot: "Same lot code", company: "Same firm" },
    sameMarket: "Same regulator",
    sharedLots: "Shared lots",
    sharedFirms: "Shared firms",
    sharedIngredients: "Shared ingredients",
    open: "Open notice",
    noteLabel: "Note (optional)",
    decisionLegend: "Your decision",
    decisions: {
      same_lot: "Same lot",
      same_product: "Same product, lot not shown",
      not_same: "Not the same",
      unsure: "Unsure",
    },
    sameLotNeedsLot: "Same lot needs a shared lot code.",
    saved: "Decision saved.",
    error: "The decision could not be saved. Please try again.",
    decided: (decision, who, when) => `${decision} — ${who}, ${when}`,
    outdated: "The shared evidence has changed since this decision. Review it again.",
  },
  scope: {
    heading: "What this review does not establish",
    body:
      "A shared lot code or firm is a lead, not proof. A registration in another market does not show the product was sold there, and a lot named in two notices does not show where packs went. Record those separately, with their own evidence.",
  },
};
