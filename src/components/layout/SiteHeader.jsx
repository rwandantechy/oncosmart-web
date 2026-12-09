import { useId, useRef, useState } from "react";
import { ASSETS } from "../../config/assets";
import { ROUTES } from "../../config/routes";
import { BRAND, SITE_NAV, SITE_NAV_LABEL } from "../../content/site";
import Icon from "../Icon";

export default function SiteHeader({ compact = false }) {
  const path = window.location.pathname;
  const [menuOpen, setMenuOpen] = useState(false);
  const toggle = useRef(null);
  const navigationId = useId();

  return (
    <header className={`site-header${compact ? " compact-header" : ""}`}>
      <div className="container header-inner" onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false);
      }} onKeyDown={(event) => {
        if (event.key !== "Escape" || !menuOpen) return;
        setMenuOpen(false);
        toggle.current?.focus();
      }}>
        <a className="site-brand" href={ROUTES.home} aria-label={BRAND.publicHomeLabel}>
          <img src={ASSETS.logo} alt={BRAND.publicName} />
        </a>
        <button className="site-menu-toggle" type="button" ref={toggle} aria-expanded={menuOpen}
          aria-controls={navigationId} onClick={() => setMenuOpen((open) => !open)}>
          <Icon name={menuOpen ? "close" : "menu"} />
          Menu
        </button>
        <nav id={navigationId} className="site-nav" aria-label={SITE_NAV_LABEL}>
          {SITE_NAV.map((link) => {
            const current = path === link.href;
            return (
              <a
                key={link.label}
                href={link.href}
                aria-current={current ? "page" : undefined}
              >
                {link.label}
              </a>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
