import { useRef, useState } from "react";
import { useSessionUser } from "../auth/SessionContext";
import AdminLayout from "../components/layout/AdminLayout";
import DataScopeNote from "../components/layout/DataScopeNote";
import ErrorBanner from "../components/ui/ErrorBanner";
import { ADMIN_ROLE } from "../config/auth";
import { OVERVIEW } from "../content/admin";
import { WORKSPACE_SECTIONS } from "../content/site";
import DashboardAnalysis from "./overview/DashboardAnalysis";
import DashboardSummary from "./overview/DashboardSummary";
import RecordsReview from "./RecordsReview";
import useDashboardData from "./useDashboardData";

export default function DashboardPage() {
  const canReview = useSessionUser()?.role === ADMIN_ROLE;
  const { data, loading } = useDashboardData(canReview);
  const [recordError, setRecordError] = useState("");
  const [analysisOpened, setAnalysisOpened] = useState(false);
  const recordsRef = useRef(null);

  return (
    <AdminLayout active={WORKSPACE_SECTIONS.overview} icon={OVERVIEW.icon} title={OVERVIEW.title}>
      <div className="workspace-dashboard">
        <DashboardSummary data={data} loading={loading} canReview={canReview} />
        <ErrorBanner message={recordError} />
        <RecordsReview ref={recordsRef} sources={data.sources} onError={setRecordError} />
        <details className="dashboard-disclosure" onToggle={(event) => {
          if (event.currentTarget.open) setAnalysisOpened(true);
        }}>
          <summary>Notice analysis and data quality</summary>
          {analysisOpened && (
            <DashboardAnalysis sources={data.sources}
              onFilter={(patch) => recordsRef.current?.applyFilters(patch)} />
          )}
        </details>
        <DataScopeNote {...OVERVIEW.scope} />
      </div>
    </AdminLayout>
  );
}
