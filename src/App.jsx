import CollectionToolsPage from "./admin/CollectionToolsPage";
import CrossMarketPage from "./admin/CrossMarketPage";
import DashboardPage from "./admin/DashboardPage";
import DrugListPage from "./admin/DrugListPage";
import ResearchAssistantPage from "./admin/ResearchAssistantPage";
import ReviewPage from "./admin/ReviewPage";
import SettingsPage from "./admin/SettingsPage";
import AuthPage from "./auth/AuthPage";
import RequireSession from "./auth/RequireSession";
import SkipLink from "./components/layout/SkipLink";
import { AUTH_MODES, SIGNUP_OPEN } from "./config/auth";
import {
  PAGES,
  PAGES_REQUIRING_SESSION,
  ROUTES,
  pageForPath,
} from "./config/routes";
import ContentPage from "./pages/ContentPage";
import ConcernPage from "./product/ConcernPage";
import ProductWorkspace from "./product/ProductWorkspace";
import SearchPage from "./search/SearchPage";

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
};

export default function App() {
  const page = pageForPath(window.location.pathname);
  const view = PAGE_VIEWS[page]();

  const gated = PAGES_REQUIRING_SESSION.includes(page) ? (
    <RequireSession>{view}</RequireSession>
  ) : (
    view
  );

  return (
    <>
      <SkipLink />
      {gated}
    </>
  );
}
