const CHECKS = {
  quality_defect: "Compare the product name, strength, pack size, and lot number on your pack with the notice.",
  labelling: "Compare the pack and its label with the description in the notice. Check which products or lots the regulator names.",
  counterfeit: "Look for the packaging, markings, and lot details the regulator describes. Check the official notice for photos if it provides them.",
  compounded: "Check the pharmacy or facility named in the notice, the formulation, and any lot or date on your label.",
  unauthorised: "Check the exact name and presentation on your pack, and look for the supplier or product identifier named in the notice.",
  safety_communication: "Check who the notice applies to and read the regulator’s instructions in the original notice.",
  unclear: "Open the regulator notice to see which products or people it covers. Compare the pack details if the notice names a specific pack.",
};

export default function PublicNoticeCheck({ alert }) {
  const productFields = [
    ["Manufacturer", alert.manufacturer],
    ["Distributor", alert.distributor],
  ].filter(([, value]) => value);

  return (
    <>
      <section className="registry-verified">
        <h3>What happened</h3>
        <p>{alert.reason || "The reason is unavailable in our copy of the notice."}</p>
      </section>
      <section className="registry-verified">
        <h3>What to check</h3>
        <p>{CHECKS[alert.public_check_kind] || CHECKS.unclear}</p>
        {(alert.more_info || productFields.length > 0) && (
          <div className="notice-check-source">
            <h4>Saved product and pack details</h4>
            {productFields.length > 0 && (
              <dl className="notice-check-fields">
                {productFields.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
              </dl>
            )}
            {alert.more_info && <p>{alert.more_info}</p>}
          </div>
        )}
        {alert.source_url && (
          <p className="notice-check-source">
            <a href={alert.source_url} target="_blank" rel="noreferrer">Open the regulator notice</a>
          </p>
        )}
      </section>
    </>
  );
}
