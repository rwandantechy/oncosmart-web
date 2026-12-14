import { useSessionUser } from "../../auth/SessionContext";
import { ADMIN_ROLE } from "../../config/auth";
import { WORKSPACE_NAV_GROUPS, WORKSPACE_NAV_LABEL, WORKSPACE_SECTIONS } from "../../content/site";
import Icon from "../Icon";

const adminSections = new Set([
  WORKSPACE_SECTIONS.review,
  WORKSPACE_SECTIONS.crossMarket,
  WORKSPACE_SECTIONS.product,
  WORKSPACE_SECTIONS.collection,
]);
const mobileSections = new Set([WORKSPACE_SECTIONS.overview, WORKSPACE_SECTIONS.review, WORKSPACE_SECTIONS.product]);

function NavLink({ item, active }) {
  const isActive = active === item.id;

  return (
    <a
      className={[
        "side-link",
        isActive && "is-active",
        item.external && "side-link--open",
      ]
        .filter(Boolean)
        .join(" ")}
      href={item.href}
      aria-current={isActive ? "page" : undefined}
    >
      <Icon name={item.icon} variant="workspace" />
      <span className="side-link-label">
        <span className="side-link-wide">{item.label}</span>
        <span className="side-link-narrow">{item.compactLabel || item.label}</span>
      </span>
    </a>
  );
}

export default function WorkspaceNav({ active }) {
  const isAdmin = useSessionUser()?.role === ADMIN_ROLE;
  const groups = WORKSPACE_NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter(({ id }) => isAdmin || !adminSections.has(id)),
  }));
  const tools = groups.flatMap(({ items }) => items).filter(({ id }) => !mobileSections.has(id));

  return (
    <nav className="workspace-nav" aria-label={WORKSPACE_NAV_LABEL}>
      {groups.map((group) => (
        <section
          key={group.id}
          className={`nav-group nav-group--${group.tier}`}
          aria-labelledby={`nav-group-${group.id}`}
        >
          <h2 className="nav-group-label" id={`nav-group-${group.id}`}>
            {group.label}
          </h2>
          <ul className="nav-group-list">
            {group.items.map((item) => (
              <li key={item.id} className={mobileSections.has(item.id) ? undefined : "workspace-mobile-overflow"}>
                <NavLink item={item} active={active} />
              </li>
            ))}
          </ul>
        </section>
      ))}
      <details className="workspace-mobile-more">
        <summary>More</summary>
        <ul>{tools.map((item) => <li key={item.id}><NavLink item={item} active={active} /></li>)}</ul>
      </details>
    </nav>
  );
}
