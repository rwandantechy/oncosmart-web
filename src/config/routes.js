import { NEXT_PARAM } from "./auth";

export const ROUTES = {
  home: "/",
  about: "/about",
  learn: "/learn",
  healthProfessionals: "/health-professionals",
  patients: "/patients",
  login: "/login",
  signup: "/signup",
  flagConcern: "/flag-product-concern",
  adminProduct: "/admin/product",
  adminOverview: "/admin",
  adminAssistant: "/admin/assistant",
  adminReview: "/admin/review",
  adminCrossMarket: "/admin/cross-market",
  adminCollection: "/admin/collection",
  adminDrugs: "/admin/drugs",
  adminSettings: "/admin/settings",
};

export const ANCHOR_IDS = {
  siteFooter: "site-footer",
  dataScope: "data-scope",
  assistantScope: "assistant-scope",
  accountSettings: "account-settings",
  collectionTools: "collection-tools",
  aiProviders: "ai-providers",
  drugList: "drug-list",
};

export const ANCHORS = Object.fromEntries(
  Object.entries(ANCHOR_IDS).map(([name, id]) => [name, `#${id}`]),
);

export const PAGES = {
  home: "home",
  notFound: "notFound",
  about: "about",
  learn: "learn",
  healthProfessionals: "healthProfessionals",
  patients: "patients",
  login: "login",
  signup: "signup",
  flagConcern: "flagConcern",
  adminProduct: "adminProduct",
  adminOverview: "adminOverview",
  adminAssistant: "adminAssistant",
  adminReview: "adminReview",
  adminCrossMarket: "adminCrossMarket",
  adminCollection: "adminCollection",
  adminDrugs: "adminDrugs",
  adminSettings: "adminSettings",
};

const PAGE_BY_PATH = {
  [ROUTES.home]: PAGES.home,
  [ROUTES.about]: PAGES.about,
  [ROUTES.learn]: PAGES.learn,
  [ROUTES.healthProfessionals]: PAGES.healthProfessionals,
  [ROUTES.patients]: PAGES.patients,
  [ROUTES.login]: PAGES.login,
  [ROUTES.signup]: PAGES.signup,
  [ROUTES.flagConcern]: PAGES.flagConcern,
  [ROUTES.adminProduct]: PAGES.adminProduct,
  [ROUTES.adminAssistant]: PAGES.adminAssistant,
  [ROUTES.adminReview]: PAGES.adminReview,
  [ROUTES.adminCrossMarket]: PAGES.adminCrossMarket,
  [ROUTES.adminCollection]: PAGES.adminCollection,
  [ROUTES.adminDrugs]: PAGES.adminDrugs,
  [ROUTES.adminSettings]: PAGES.adminSettings,
  [ROUTES.adminOverview]: PAGES.adminOverview,
};

/** Pages that read workspace data, which the API serves only to a signed-in user. */
export const PAGES_REQUIRING_SESSION = [
  PAGES.adminOverview,
  PAGES.adminAssistant,
  PAGES.adminReview,
  PAGES.adminCrossMarket,
  PAGES.adminProduct,
  PAGES.adminCollection,
  PAGES.adminDrugs,
  PAGES.adminSettings,
];

export function pageForPath(pathname) {
  const path = pathname.replace(/\/+$/, "") || ROUTES.home;
  return PAGE_BY_PATH[path] || PAGES.notFound;
}

/** Sign-in URL that reopens `pathname` afterwards. */
export function loginPathFor(pathname) {
  return `${ROUTES.login}?${new URLSearchParams({ [NEXT_PARAM]: pathname })}`;
}

/**
 * Keeps a `next` value usable as a redirect target. Anything that is not a
 * plain same-origin path is discarded so the parameter cannot send a visitor
 * to another site.
 */
export function safeRedirectPath(value, fallback = ROUTES.adminOverview) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return fallback;
  return value;
}
