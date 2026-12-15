/** Plain wording for the at-a-glance line on public notices. The API sends codes read from
 * the regulator's own text; the regulator's wording is always shown next to these. */
export const GLANCE = {
  kinds: {
    quality_problem: "Quality problem",
    labelling: "Labelling error",
    counterfeit: "Counterfeit (fake) product",
    unauthorised: "Unregistered or unapproved product",
    safety_warning: "Safety warning",
    supply: "Supply or shortage notice",
  },
  compounded: "Pharmacy-made (compounded)",
  problems: {
    sterility: "The notice cites a sterility-assurance concern.",
    contamination: "The notice cites possible contamination.",
    foreign_tablet: "The notice reports a foreign tablet in the pack.",
    particles: "The notice cites foreign particles or material.",
    potency_low: "The notice reports that the product may be below its stated strength.",
    potency_high: "The notice reports that the product may be above its stated strength.",
    impurities: "The notice cites impurities or product degradation.",
    dissolution: "The notice cites a dissolution-test concern.",
    stability: "The notice cites a stability or expiry concern.",
    temperature: "The notice cites a temperature-control concern.",
    container: "The notice cites a container or closure concern.",
    appearance: "The notice cites a change in product appearance.",
    manufacturing: "The notice cites a manufacturing-quality concern.",
    labelling: "The notice cites a labelling concern.",
    specification: "The notice cites a specification or test failure.",
  },
  scope: {
    listed_lots: "Lots or batches named in the notice:",
    all_lots: "The notice states that all lots are in scope.",
    not_stated: "No lot or batch codes were identified in the saved text. This does not establish that no lots were affected.",
    not_applicable: "This notice is not presented as a lot-specific action.",
  },
  moreLots: (count) => `and ${count} more in the pack details`,
  regulatorWording: "Regulator's wording:",
  noReason: "The regulator did not provide a reason in this record.",
};
