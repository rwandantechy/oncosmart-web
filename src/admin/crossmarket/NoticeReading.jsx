import { CROSS_MARKET } from "../../content/crossMarket";

const TEXT = CROSS_MARKET.reading;

function Quoted({ quote, children }) {
  const showQuote = quote && (typeof children !== "string" || children.trim() !== quote.trim());
  return (
    <span className="cm-quoted">
      <span>{children}</span>
      {showQuote && <q className="cm-quote">{quote}</q>}
    </span>
  );
}

function RuleReading({ notice }) {
  return (
    <div className="cm-subsection">
      <h4>{TEXT.ruleHeading}</h4>
      <p className="cm-muted">{TEXT.ruleNote}</p>
      <dl className="cm-facts">
        <dt>{TEXT.lotsLabel}</dt>
        <dd>
          {notice.lots.length ? (
            <ul className="cm-chips">
              {notice.lots.map(({ lot, source }) => (
                <li key={lot} className="cm-chip">
                  <code>{lot}</code> <small>{TEXT.lotSource[source] || source}</small>
                </li>
              ))}
            </ul>
          ) : (
            TEXT.noLots
          )}
        </dd>
        <dt>{TEXT.companiesLabel}</dt>
        <dd>
          {notice.companies.length ? (
            <ul className="cm-plain-list">
              {notice.companies.map((company) => (
                <li key={`${company.role}-${company.name}`}>
                  <Quoted quote={company.quote}>
                    <strong>{company.name}</strong> · {CROSS_MARKET.roles[company.role] || company.role}
                  </Quoted>
                </li>
              ))}
            </ul>
          ) : (
            TEXT.noCompanies
          )}
        </dd>
      </dl>
    </div>
  );
}

function QuotedValue({ item }) {
  return item ? <Quoted quote={item.quote}>{item.value}</Quoted> : null;
}

function ProductReading({ product }) {
  const rows = [
    ["generic_names", product.generic_names.map((item) => <QuotedValue key={item.value} item={item} />)],
    ["strength", product.strength && <QuotedValue item={product.strength} />],
    ["dosage_form", product.dosage_form && <QuotedValue item={product.dosage_form} />],
    ["pack", product.pack && <QuotedValue item={product.pack} />],
    ["product_codes", product.product_codes.map((item) => <QuotedValue key={item.value} item={item} />)],
    [
      "lots",
      product.lots.map((lot, index) => (
        <Quoted key={`${lot.lot}-${index}`} quote={lot.quote}>
          <code>{lot.lot}</code>
          {lot.expiry ? ` · ${lot.expiry}` : ""}
        </Quoted>
      )),
    ],
    [
      "companies",
      product.companies.map((company) => (
        <Quoted key={`${company.role}-${company.name}`} quote={company.quote}>
          <strong>{company.name}</strong> · {CROSS_MARKET.roles[company.role] || company.role}
        </Quoted>
      )),
    ],
    ["distribution", product.distribution && <QuotedValue item={product.distribution} />],
  ].filter(([, value]) => (Array.isArray(value) ? value.length : value));

  return (
    <article className="cm-product">
      <h5>
        <QuotedValue item={product.name} />
      </h5>
      <dl className="cm-facts">
        {rows.map(([field, value]) => (
          <div key={field} className="cm-fact-row">
            <dt>{TEXT.fields[field]}</dt>
            <dd className="cm-stack">{value}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}

function AiReading({ result }) {
  const extraction = result.extraction;
  const { notice_type_hints: hints, scope_hint: scopeHint } = result.baseline;
  return (
    <div className="cm-subsection">
      <h4>{result.generated ? TEXT.aiHeading : TEXT.hintsHeading}</h4>
      <p className="cm-muted">{TEXT.sourceScope[result.source_scope]}</p>
      {hints.length || scopeHint.phrase ? (
        <div className="cm-hints">
          {result.generated ? <strong>{TEXT.hintsHeading}</strong> : null}
          <ul className="cm-plain-list">
            {hints.map((hint) => (
              <li key={hint.notice_type}>
                {CROSS_MARKET.noticeTypes[hint.notice_type]}: “{hint.phrase}”
              </li>
            ))}
            {scopeHint.phrase ? <li>{TEXT.scopeHint(scopeHint.phrase)}</li> : null}
          </ul>
        </div>
      ) : null}
      {result.error ? <p className="cm-error">{result.error}</p> : null}
      {!result.generated && !result.error ? <p className="cm-muted">{TEXT.aiDisabled}</p> : null}
      {extraction ? (
        <>
          <p className="cm-muted">{TEXT.aiNote}</p>
          {extraction.products.length ? (
            extraction.products.map((product, index) => (
              <ProductReading key={`${product.name.value}-${index}`} product={product} />
            ))
          ) : (
            <p className="cm-muted">{TEXT.noProducts}</p>
          )}
        </>
      ) : null}
      {result.rejected.length ? (
        <details className="cm-rejected">
          <summary>{TEXT.rejectedHeading(result.rejected.length)}</summary>
          <ul className="cm-plain-list">
            {result.rejected.map((item) => (
              <li key={`${item.path}-${item.claimed}`}>
                <code>{item.claimed}</code> — {item.reason}
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </div>
  );
}

export default function NoticeReading({ notice, reading, onRead }) {
  return (
    <section className="cm-section" aria-labelledby="cm-reading-heading">
      <h3 id="cm-reading-heading">{TEXT.heading}</h3>
      <RuleReading notice={notice} />
      <div className="cm-subsection">
        <button type="button" className="review-btn review-btn-approve" onClick={onRead} disabled={reading.busy}>
          {reading.busy ? TEXT.aiBusy : TEXT.aiButton}
        </button>
        {reading.error ? <p className="cm-error">{reading.error}</p> : null}
      </div>
      {reading.result ? <AiReading result={reading.result} /> : null}
    </section>
  );
}
