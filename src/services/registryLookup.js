const CANADA = "https://health-products.canada.ca";
const FDA_DATA = "https://api.fda.gov/drug/drugsfda.json";
const FDA_RECORD = "https://www.accessdata.fda.gov/scripts/cder/daf/index.cfm";
export const REGISTRY_RESULT_LIMIT = 12;

async function getResults(url, signal, allowNoMatches = false) {
  const response = await fetch(url, { signal, credentials: "omit" });
  if (allowNoMatches && response.status === 404) return null;
  if (!response.ok) throw new Error("The regulator database could not be reached.");
  return response.json();
}

async function searchCanada(term, signal) {
  const url = new URL("/api/drug/drugproduct/", CANADA);
  url.search = new URLSearchParams({
    lang: "en",
    type: "json",
    [/^\d{8}$/.test(term) ? "din" : "brandname"]: term,
  });
  const rows = await getResults(url, signal);
  if (!Array.isArray(rows)) throw new Error("Health Canada returned an unexpected response.");
  return rows.filter((row) => row?.class_name === "Human" && row.brand_name
    && /^\d{8}$/.test(row.drug_identification_number) && Number.isInteger(row.drug_code))
    .slice(0, REGISTRY_RESULT_LIMIT)
    .map((row) => ({
      id: row.drug_identification_number,
      name: row.brand_name,
      identifier: `DIN ${row.drug_identification_number}`,
      details: row.company_name,
      url: `${CANADA}/dpd-bdpp/info?${new URLSearchParams({ code: row.drug_code, lang: "eng" })}`,
      drugCode: row.drug_code,
    }));
}

async function searchUs(term, signal) {
  const phrase = term.replace(/[\\"]/g, "\\$&");
  const url = new URL(FDA_DATA);
  url.search = new URLSearchParams({
    search: `products.brand_name:"${phrase}" OR products.active_ingredients.name:"${phrase}"`,
    limit: String(REGISTRY_RESULT_LIMIT),
  });
  const response = await getResults(url, signal, true);
  if (response === null) return [];
  if (!Array.isArray(response.results)) throw new Error("The FDA returned an unexpected response.");
  const matches = (name) => typeof name === "string"
    && name.toLowerCase().includes(term.toLowerCase());
  return response.results.flatMap((row) => {
    const application = /^(?:NDA|ANDA|BLA)(\d{6})$/.exec(row?.application_number);
    if (!application || !Array.isArray(row.products)) return [];
    const source = `${FDA_RECORD}?${new URLSearchParams({ event: "overview.process", ApplNo: application[1] })}`;
    return row.products
      .filter((product) => product?.brand_name && product.product_number
        && (matches(product.brand_name) || product.active_ingredients?.some(({ name }) => matches(name))))
      .map((product) => ({
        id: `${row.application_number}:${product.product_number}`,
        name: product.brand_name,
        identifier: row.application_number,
        details: [
          product.active_ingredients?.map(({ name, strength }) => [name, strength].filter(Boolean).join(" ")).join(", "),
          product.dosage_form, row.sponsor_name, product.marketing_status,
        ].filter(Boolean).join(" · "),
        url: source,
        strength: product.active_ingredients?.map(({ strength }) => strength).filter(Boolean).join(" / "),
        dosageForm: product.dosage_form,
      }));
  }).slice(0, REGISTRY_RESULT_LIMIT);
}

export function searchRegistry(market, query, signal) {
  const cleaned = query.replace(/[%_]/g, "").trim();
  const term = market === "CA" ? cleaned.replace(/^DIN\s+(?=\d{8}$)/i, "") : cleaned;
  if ((term.match(/[\p{L}\p{N}]/gu) || []).length < 2) {
    throw new Error("Enter a medicine name or Canadian drug identification number.");
  }
  return market === "CA" ? searchCanada(term, signal) : searchUs(term, signal);
}

export async function registrationDraft(market, entry, signal) {
  const draft = { brand: entry.name, registry_url: entry.url };
  if (market === "US") {
    return { ...draft, strength: entry.strength, dosage_form: entry.dosageForm };
  }

  const params = new URLSearchParams({ lang: "en", type: "json", id: entry.drugCode });
  const [form, ingredients] = await Promise.allSettled(
    ["form", "activeingredient"].map((path) =>
      getResults(`${CANADA}/api/drug/${path}/?${params}`, signal)),
  );
  const forms = Array.isArray(form.value) ? form.value : [];
  const strengths = Array.isArray(ingredients.value) ? ingredients.value : [];
  return {
    ...draft,
    registration_number: entry.id,
    licence_holder: entry.details,
    dosage_form: forms.map((row) => row.pharmaceutical_form_name).filter(Boolean).join(" / "),
    strength: strengths.map(({ strength, strength_unit, dosage_value, dosage_unit }) => {
      if (!strength || !strength_unit || Boolean(dosage_value) !== Boolean(dosage_unit)) return "";
      const amount = `${strength} ${strength_unit}`;
      return dosage_value ? `${amount} / ${dosage_value} ${dosage_unit}` : amount;
    }).filter(Boolean).join(" + "),
  };
}
