import { useCallback, useState } from "react";
import { useSessionUser } from "../auth/SessionContext";
import AdminLayout from "../components/layout/AdminLayout";
import { ADMIN_ROLE } from "../config/auth";
import { ROUTES } from "../config/routes";
import { WORKSPACE_SECTIONS } from "../content/site";
import useAsyncData from "../hooks/useAsyncData";
import { listConcerns } from "../services/productService";
import ConcernReviewCard from "./ConcernReviewCard";

const PAGE_SIZE = 50;

function ConcernInbox() {
  const [offset, setOffset] = useState(0);
  const load = useCallback(() => listConcerns(offset), [offset]);
  const { data: reports, error, loading } = useAsyncData(load);

  if (loading) return <p role="status">Loading product reports…</p>;
  if (error) return <p role="alert">Product reports could not be loaded. {error}</p>;

  return (
    <div className="product-stack">
      {reports?.length
        ? reports.map((report) => <ConcernReviewCard key={report.id} flag={report} />)
        : <p>{offset ? "No more product reports." : "No product reports have been submitted."}</p>}
      {(offset > 0 || reports?.length === PAGE_SIZE) && (
        <div className="card-actions">
          {offset > 0 && <button type="button" className="secondary-button" onClick={() => setOffset(offset - PAGE_SIZE)}>Previous</button>}
          {reports?.length === PAGE_SIZE && <button type="button" className="secondary-button" onClick={() => setOffset(offset + PAGE_SIZE)}>Next</button>}
        </div>
      )}
    </div>
  );
}

export default function ProductWorkspace() {
  const isAdmin = useSessionUser()?.role === ADMIN_ROLE;

  return (
    <AdminLayout active={WORKSPACE_SECTIONS.product} icon="review" title="Product reports">
      {!isAdmin ? <p role="alert">Product reports are available to workspace administrators.</p> : (
        <section className="stewardship-concerns" aria-labelledby="private-concerns-heading">
          <header className="card-actions">
            <h2 id="private-concerns-heading">Private reports</h2>
            <a className="secondary-button" href={ROUTES.flagConcern}>Report a product concern</a>
          </header>
          <ConcernInbox />
        </section>
      )}
    </AdminLayout>
  );
}
