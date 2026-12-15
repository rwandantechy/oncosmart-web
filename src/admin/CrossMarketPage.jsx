import { useCallback, useEffect, useState } from "react";
import { useSessionUser } from "../auth/SessionContext";
import Icon from "../components/Icon";
import AdminLayout from "../components/layout/AdminLayout";
import DataScopeNote from "../components/layout/DataScopeNote";
import EmptyState from "../components/ui/EmptyState";
import ErrorBanner from "../components/ui/ErrorBanner";
import { ADMIN_ROLE } from "../config/auth";
import { CROSS_MARKET, marketLabel } from "../content/crossMarket";
import { WORKSPACE_SECTIONS } from "../content/site";
import useAsyncData from "../hooks/useAsyncData";
import { getAlert } from "../services/alertsService";
import { getCandidates, readNotice } from "../services/crossMarketService";
import { formatDate } from "../utils/date";
import { regulatorLabel } from "../utils/text";
import AssessmentPanel from "./crossmarket/AssessmentPanel";
import CandidateList from "./crossmarket/CandidateList";
import LotLookup from "./crossmarket/LotLookup";
import NoticePicker from "./crossmarket/NoticePicker";
import NoticeReading from "./crossmarket/NoticeReading";
import RegistrationPanel from "./crossmarket/RegistrationPanel";

const RECORD_PARAM = "record";
const IDLE_READING = { busy: false, error: "", result: null };

function recordFromUrl() {
  return new URLSearchParams(window.location.search).get(RECORD_PARAM) || "";
}

function NoticeAnalysis({ recordId, onOpen }) {
  const [includeSameMarket, setIncludeSameMarket] = useState(false);
  const [version, setVersion] = useState(0);
  const [view, setView] = useState({ data: null, loading: false, error: "" });
  const [reading, setReading] = useState(IDLE_READING);

  useEffect(() => {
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
  const data = view.data;
  const notice = data?.notice;
  if (!notice) {
    if (view.error) return <><ErrorBanner message={view.error} /><button type="button" className="secondary-button" onClick={reload}>Retry analysis</button></>;
    return <p className="cm-muted" role="status">Loading notice analysis…</p>;
  }

  return (
    <div className="cm-analysis-content" aria-busy={view.loading}>
      {notice.ingredients.length ? (
        <div className="cm-ingredient-strip">
          <strong>{CROSS_MARKET.ingredientsLabel}</strong>
          <ul className="cm-chips">{notice.ingredients.map((ingredient) => (
            <li key={ingredient} className="cm-chip">{ingredient}</li>
          ))}</ul>
        </div>
      ) : <p className="cm-warning">{CROSS_MARKET.noIngredient}</p>}
      {!data.reviews_available && <p className="cm-warning">{CROSS_MARKET.storeUnavailable}</p>}
      <NoticeReading notice={notice} reading={reading} onRead={read} />
      <AssessmentPanel
        recordId={recordId}
        assessment={data.assessment}
        questions={data.questions}
        available={data.reviews_available}
        suggestion={reading.result?.extraction?.notice_type}
        onSaved={reload}
      />
      <CandidateList recordId={recordId} data={data} includeSameMarket={includeSameMarket}
        onToggle={setIncludeSameMarket} onSaved={reload} onOpen={onOpen} />
    </div>
  );
}

function SelectedNotice({ recordId, onSelect }) {
  const [analysisLoaded, setAnalysisLoaded] = useState(false);
  const load = useCallback(() => getAlert(recordId), [recordId]);
  const { data: notice, loading, error } = useAsyncData(load);
  if (loading) return <p className="cm-muted" role="status">Loading notice…</p>;
  if (error) return <ErrorBanner message={error} />;
  if (!notice) return null;
  const metadata = [
    regulatorLabel(notice.source_org, notice.source_org),
    marketLabel(notice.source_country),
    notice.publish_date && formatDate(notice.publish_date),
  ].filter(Boolean);

  return (
    <>
      <header className="cm-notice-head">
        <div>
          <h2>{notice.product_name || notice.record_id}</h2>
          <p>{metadata.join(" · ")}</p>
        </div>
        {notice.source_url && (
          <a className="cm-source-action" href={notice.source_url} target="_blank" rel="noreferrer">
            {CROSS_MARKET.sourceLink} <Icon name="arrowRight" />
          </a>
        )}
      </header>
      <RegistrationPanel recordId={recordId} productName={notice.product_name} />
      <details className="cm-panel cm-analysis cm-registration-disclosure" onToggle={(event) => {
        if (event.currentTarget.open) setAnalysisLoaded(true);
      }}>
        <summary><Icon name="noticeReview" />Notice analysis and related recalls</summary>
        {analysisLoaded && <NoticeAnalysis recordId={recordId} onOpen={onSelect} />}
      </details>
    </>
  );
}

export default function CrossMarketPage() {
  const isAdmin = useSessionUser()?.role === ADMIN_ROLE;
  const [recordId, setRecordId] = useState(recordFromUrl);
  const select = useCallback((id) => {
    const url = new URL(window.location.href);
    url.searchParams.set(RECORD_PARAM, id);
    window.history.replaceState(null, "", url);
    setRecordId(id);
    document.getElementById("cm-detail")?.focus();
  }, []);

  if (!isAdmin) {
    return (
      <AdminLayout active={WORKSPACE_SECTIONS.crossMarket} title={CROSS_MARKET.title}>
        <ErrorBanner message="Cross-market review is available to workspace administrators." />
      </AdminLayout>
    );
  }

  return (
    <AdminLayout active={WORKSPACE_SECTIONS.crossMarket} title={CROSS_MARKET.title}>
      <section className="review-page cm-page">
        <div className="review-hero cm-hero">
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
          <div id="cm-detail" className="cm-detail" tabIndex={-1}>
            {recordId
              ? <SelectedNotice key={recordId} recordId={recordId} onSelect={select} />
              : <EmptyState icon="markets" title={CROSS_MARKET.empty.title} body={CROSS_MARKET.empty.body} />}
          </div>
        </div>
      </section>
      <DataScopeNote title={CROSS_MARKET.scope.heading} text={CROSS_MARKET.scope.body} />
    </AdminLayout>
  );
}
