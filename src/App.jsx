import { lazy, Suspense } from "react";
import RequireSession from "./auth/RequireSession";
import SkipLink from "./components/layout/SkipLink";
import SiteFooter from "./components/layout/SiteFooter";
import SiteHeader from "./components/layout/SiteHeader";
import { AUTH_MODES, SIGNUP_OPEN } from "./config/auth";
import {
  PAGES,
  PAGES_REQUIRING_SESSION,
  ROUTES,
  pageForPath,
} from "./config/routes";
import { MAIN_CONTENT_ID } from "./content/states";
import SearchPage from "./search/SearchPage";

const AuthPage = lazy(() => import("./auth/AuthPage"));
const ConcernPage = lazy(() => import("./product/ConcernPage"));
const ContentPage = lazy(() => import("./pages/ContentPage"));
const CrossMarketPage = lazy(() => import("./admin/CrossMarketPage"));
const CollectionToolsPage = lazy(() => import("./admin/CollectionToolsPage"));
const DashboardPage = lazy(() => import("./admin/DashboardPage"));
const DrugListPage = lazy(() => import("./admin/DrugListPage"));
const ResearchAssistantPage = lazy(() => import("./admin/ResearchAssistantPage"));
const ReviewPage = lazy(() => import("./admin/ReviewPage"));
const SettingsPage = lazy(() => import("./admin/SettingsPage"));
const ProductWorkspace = lazy(() => import("./product/ProductWorkspace"));

function LoginPage() {
  return <AuthPage mode={AUTH_MODES.login} />;
}

function SignupPage() {
  if (!SIGNUP_OPEN) {
    window.location.replace(ROUTES.home);
    return null;
  }
  return <AuthPage mode={AUTH_MODES.signup} />;
}

function NotFoundPage() {
  return (
    <>
      <SiteHeader />
      <main id={MAIN_CONTENT_ID} tabIndex={-1} className="container content-page">
        <h1>Page not found</h1>
        <p>The address may have changed.</p>
        <a className="inline-source-link" href={ROUTES.home}>Search medicine alerts</a>
      </main>
      <SiteFooter />
    </>
  );
}

const PAGE_VIEWS = {
  [PAGES.login]: () => <LoginPage />,
  [PAGES.signup]: () => <SignupPage />,
  [PAGES.about]: () => <ContentPage page={PAGES.about} />,
  [PAGES.learn]: () => <ContentPage page={PAGES.learn} />,
  [PAGES.healthProfessionals]: () => <ContentPage page={PAGES.healthProfessionals} />,
  [PAGES.patients]: () => <ContentPage page={PAGES.patients} />,
  [PAGES.adminAssistant]: () => <ResearchAssistantPage />,
  [PAGES.flagConcern]: () => <ConcernPage />,
  [PAGES.adminProduct]: () => <ProductWorkspace />,
  [PAGES.adminReview]: () => <ReviewPage />,
  [PAGES.adminCrossMarket]: () => <CrossMarketPage />,
  [PAGES.adminCollection]: () => <CollectionToolsPage />,
  [PAGES.adminDrugs]: () => <DrugListPage />,
  [PAGES.adminSettings]: () => <SettingsPage />,
  [PAGES.adminOverview]: () => <DashboardPage />,
  [PAGES.home]: () => <SearchPage />,
  [PAGES.notFound]: () => <NotFoundPage />,
};

export default function App() {
  const page = pageForPath(window.location.pathname);
  const view = PAGE_VIEWS[page]();

  const gated = PAGES_REQUIRING_SESSION.includes(page) ? (
    <RequireSession>
      <Suspense fallback={
        <main id={MAIN_CONTENT_ID} tabIndex={-1} className="session-gate">
          <p role="status">Loading workspace…</p>
        </main>
      }>
        {view}
      </Suspense>
    </RequireSession>
  ) : (
    <Suspense fallback={null}>{view}</Suspense>
  );

  return (
    <>
      <SkipLink />
      {gated}
    </>
  );
}
