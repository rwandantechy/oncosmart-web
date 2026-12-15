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
    sterility: "The maker could not show that the product is sterile.",
    contamination: "The product may be contaminated.",
    foreign_tablet: "A different tablet may be in the pack.",
    particles: "Particles of foreign material were found or may be present in the product.",
    potency_low: "The product contains less of the active medicine than it should.",
    potency_high: "The product contains more of the active medicine than it should.",
    impurities: "Impurities or breakdown products were above the allowed limit.",
    dissolution: "The medicine failed the test that checks how it is released.",
    stability: "The product may not stay within its quality limits until its expiry date.",
    temperature: "The product was stored at the wrong temperature.",
    container: "There is a fault with the container or its seal.",
    appearance: "The product changed colour.",
    manufacturing: "The product was not made under the required quality controls.",
    labelling: "There is an error on the label or packaging.",
    specification: "The product failed one of its quality tests.",
  },
  scope: {
    listed_lots: "Lots or batches named in the notice:",
    all_lots: "All lots of this product.",
    not_stated: "No labelled lot or batch codes found. Check the pack details and the regulator's notice.",
    not_applicable: "About the medicine itself, not specific lots.",
  },
  moreLots: (count) => `and ${count} more in the pack details`,
  regulatorWording: "Regulator's wording:",
  noReason: "The regulator did not provide a reason in this record.",
};
