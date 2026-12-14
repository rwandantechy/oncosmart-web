import { useCallback, useEffect, useState } from "react";
import AdminLayout from "../components/layout/AdminLayout";
import DataScopeNote from "../components/layout/DataScopeNote";
import EmptyState from "../components/ui/EmptyState";
import ErrorBanner from "../components/ui/ErrorBanner";
import { CROSS_MARKET, marketLabel } from "../content/crossMarket";
import { WORKSPACE_SECTIONS } from "../content/site";
import { getCandidates, readNotice } from "../services/crossMarketService";
import { formatDate } from "../utils/date";
import { regulatorLabel } from "../utils/text";
import AssessmentPanel from "./crossmarket/AssessmentPanel";
import CandidateList from "./crossmarket/CandidateList";
import LotLookup from "./crossmarket/LotLookup";
import NoticePicker from "./crossmarket/NoticePicker";
import NoticeReading from "./crossmarket/NoticeReading";

const RECORD_PARAM = "record";
const IDLE_READING = { busy: false, error: "", result: null };

function recordFromUrl() {
  return new URLSearchParams(window.location.search).get(RECORD_PARAM) || "";
}

export default function CrossMarketPage() {
  const [recordId, setRecordId] = useState(recordFromUrl);
  const [includeSameMarket, setIncludeSameMarket] = useState(false);
  const [version, setVersion] = useState(0);
  const [view, setView] = useState({ data: null, loading: false, error: "" });
  const [reading, setReading] = useState(IDLE_READING);

  const select = useCallback((id) => {
    const url = new URL(window.location.href);
    url.searchParams.set(RECORD_PARAM, id);
    window.history.replaceState(null, "", url);
    setRecordId(id);
    setReading(IDLE_READING);
    document.getElementById("cm-detail")?.focus();
  }, []);

  useEffect(() => {
    if (!recordId) return undefined;
    const controller = new AbortController();
    setView((current) => ({ ...current, loading: true, error: "" }));
    getCandidates(recordId, includeSameMarket, controller.signal)
      .then((data) => setView({ data, loading: false, error: "" }))
      .catch((error) => {
        if (error.name !== "AbortError") setView({ data: null, loading: false, error: CROSS_MARKET.loadError });
      });
    return () => controller.abort();
  }, [recordId, includeSameMarket, version]);

  async function read() {
    setReading({ busy: true, error: "", result: null });
    try {
      setReading({ busy: false, error: "", result: await readNotice(recordId) });
    } catch {
      setReading({ busy: false, error: CROSS_MARKET.reading.aiError, result: null });
    }
  }

  const reload = () => setVersion((value) => value + 1);
  const data = view.data && view.data.notice.record_id === recordId ? view.data : null;
  const notice = data?.notice;

  return (
    <AdminLayout active={WORKSPACE_SECTIONS.crossMarket} title={CROSS_MARKET.title}>
      <section className="review-page cm-page">
        <div className="review-hero">
          <div>
            <h2>{CROSS_MARKET.hero.heading}</h2>
            <p>{CROSS_MARKET.hero.intro}</p>
          </div>
        </div>
        <div className="cm-layout">
          <div className="cm-sidebar">
            <NoticePicker selectedId={recordId} onSelect={select} />
            <LotLookup onSelect={select} />
          </div>
          <div id="cm-detail" className="cm-detail" tabIndex={-1} aria-busy={view.loading}>
            {!recordId ? <EmptyState icon="markets" title={CROSS_MARKET.empty.title} body={CROSS_MARKET.empty.body} /> : null}
            <ErrorBanner message={view.error} />
            {recordId && view.loading && !data ? <p className="cm-muted" role="status">Loading…</p> : null}
            {notice ? (
              <>
                <header className="cm-notice-head">
                  <h2>{notice.product_name || notice.record_id}</h2>
                  <p className="cm-muted">
                    {regulatorLabel(notice.source_org, notice.source_org)} · {marketLabel(notice.market)} ·{" "}
                    {formatDate(notice.publish_date)}
                    {notice.source_url ? (
                      <>
                        {" · "}
                        <a href={notice.source_url} target="_blank" rel="noreferrer">
                          {CROSS_MARKET.sourceLink}
                        </a>
                      </>
                    ) : null}
                  </p>
                  {notice.ingredients.length ? (
                    <p>
                      <strong>{CROSS_MARKET.ingredientsLabel}:</strong> {notice.ingredients.join(", ")}
                    </p>
                  ) : (
                    <p className="cm-warning">{CROSS_MARKET.noIngredient}</p>
                  )}
                  {!data.reviews_available ? <p className="cm-warning">{CROSS_MARKET.storeUnavailable}</p> : null}
                </header>
                <NoticeReading notice={notice} reading={reading} onRead={read} />
                <AssessmentPanel
                  recordId={recordId}
                  assessment={data.assessment}
                  questions={data.questions}
                  available={data.reviews_available}
                  suggestion={reading.result?.extraction?.notice_type}
                  onSaved={reload}
                />
                <CandidateList
                  recordId={recordId}
                  data={data}
                  includeSameMarket={includeSameMarket}
                  onToggle={setIncludeSameMarket}
                  onSaved={reload}
                  onOpen={select}
                />
              </>
            ) : null}
          </div>
        </div>
      </section>
      <DataScopeNote title={CROSS_MARKET.scope.heading} text={CROSS_MARKET.scope.body} />
    </AdminLayout>
  );
}
