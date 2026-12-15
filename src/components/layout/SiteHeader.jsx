import { useEffect, useId, useRef, useState } from "react";
import { ASSETS } from "../../config/assets";
import { ROUTES } from "../../config/routes";
import { BRAND, SITE_NAV, SITE_NAV_LABEL } from "../../content/site";
import Icon from "../Icon";

const COMPACT_NAV = "(max-width: 700px)";

export default function SiteHeader({ compact = false }) {
  const path = window.location.pathname.replace(/\/+$/, "") || ROUTES.home;
  const [menuOpen, setMenuOpen] = useState(false);
  const toggle = useRef(null);
  const header = useRef(null);
  const navigationId = useId();

  useEffect(() => {
    if (!menuOpen) return undefined;
    const compactNav = window.matchMedia(COMPACT_NAV);
    function closeOutside(event) {
      if (!header.current?.contains(event.target)) setMenuOpen(false);
    }
    function closeOnResize(event) {
      if (!event.matches) setMenuOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    compactNav.addEventListener("change", closeOnResize);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      compactNav.removeEventListener("change", closeOnResize);
    };
  }, [menuOpen]);

  return (
    <header ref={header} className={`site-header${compact ? " compact-header" : ""}`}>
      <div className="container header-inner" onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false);
      }} onKeyDown={(event) => {
        if (event.key !== "Escape" || !menuOpen) return;
        event.preventDefault();
        setMenuOpen(false);
        toggle.current?.focus();
      }}>
        <a className="site-brand" href={ROUTES.home} aria-label={BRAND.publicHomeLabel}>
          <img src={ASSETS.publicLogo}
            srcSet={`${ASSETS.publicLogoSmall} 128w, ${ASSETS.publicLogo} 192w`}
            sizes="(max-width: 420px) 69px, 81px" width="192" height="124" alt={BRAND.publicName} />
        </a>
        <button className="site-menu-toggle" type="button" ref={toggle} aria-expanded={menuOpen}
          aria-controls={navigationId} onClick={() => setMenuOpen((open) => !open)}>
          <Icon name={menuOpen ? "close" : "menu"} />
          {menuOpen ? "Close" : "Menu"}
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
