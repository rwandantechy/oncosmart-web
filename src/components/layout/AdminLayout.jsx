import { useId, useState } from "react";
import { ASSETS } from "../../config/assets";
import { STORAGE_KEYS } from "../../config/storage";
import { ACCOUNT, BRAND } from "../../content/site";
import { MAIN_CONTENT_ID } from "../../content/states";
import Icon from "../Icon";
import AccountMenu from "./AccountMenu";
import AdminWarning from "./AdminWarning";
import HeaderActions from "./HeaderActions";
import WorkspaceNav from "./WorkspaceNav";
import "./admin-fonts.css";

export default function AdminLayout({ active, title, warning, children }) {
  const sidebarId = useId();
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.workspaceMenuCollapsed) === "true";
    } catch {
      return false;
    }
  });
  const menuLabel = collapsed ? "Expand workspace menu" : "Collapse workspace menu";

  function toggleWorkspaceMenu() {
    const next = !collapsed;
    setCollapsed(next);
    try {
      localStorage.setItem(STORAGE_KEYS.workspaceMenuCollapsed, String(next));
    } catch {
      // The menu can still be toggled when browser storage is unavailable.
    }
  }

  return (
    <div className={collapsed ? "admin-shell admin-shell--menu-collapsed" : "admin-shell"}>
      <aside id={sidebarId} className="admin-sidebar" aria-label="Workspace" hidden={collapsed}>
        <div className="sidebar-brand">
          <img src={ASSETS.logoOnDark} alt={BRAND.productName} />
          <p className="sidebar-brand-tagline">{BRAND.workspaceTagline}</p>
        </div>

        <div className="sidebar-body">
          <WorkspaceNav active={active} />
        </div>

        <div className="sidebar-account" aria-label={ACCOUNT.statusTitle}>
          <AccountMenu />
        </div>
      </aside>

      <main id={MAIN_CONTENT_ID} className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-inner">
            <div className="admin-title">
              <button
                type="button"
                className="workspace-menu-toggle"
                aria-controls={sidebarId}
                aria-expanded={!collapsed}
                aria-label={menuLabel}
                title={menuLabel}
                onClick={toggleWorkspaceMenu}
              >
                <Icon name={collapsed ? "menu" : "chevronLeft"} />
              </button>
              <h1>{title}</h1>
            </div>
            <HeaderActions />
          </div>
        </header>
        {warning ? <AdminWarning {...warning} /> : null}
        {children}
      </main>
    </div>
  );
}
