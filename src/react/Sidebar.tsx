import {
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEventHandler,
  type ReactNode,
} from "react";
import { join } from "./classes";

export interface SidebarItem {
  label: string;
  /** Distinguishes items with the same label; defaults to the label. */
  key?: string;
  /** 16 px icon before the label, hidden from screen readers. */
  icon?: ReactNode;
  /** A link. Drawn with renderLink unless external. */
  href?: string;
  /** Opens href in a new tab with a plain <a>, bypassing renderLink. */
  external?: boolean;
  /** An action instead of a link, such as "Start tutorial". */
  onClick?: () => void;
  /** The app decides which item matches the current page. */
  active?: boolean;
  /** A number in a small badge after the label, such as items waiting. */
  count?: number;
  /** Anything else after the label, such as a Pill. */
  badge?: ReactNode;
  /** For an action that opens a panel, drawer or menu: whether it is open (aria-expanded). */
  expanded?: boolean;
  /** For an action that opens something: the id of what it opens (aria-controls). */
  controls?: string;
  /** Makes the item a group that opens and closes. A group with an active child starts open. */
  children?: ReadonlyArray<SidebarItem>;
}

export interface SidebarSection {
  title?: string;
  items: ReadonlyArray<SidebarItem>;
}

/** What renderLink receives; spread everything but href onto the app's link component. */
export interface SidebarLinkProps {
  href: string;
  className: string;
  "aria-current"?: "page";
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  children: ReactNode;
}

export interface SidebarProps {
  sections: ReadonlyArray<SidebarSection>;
  /** Accessible name of the navigation, such as "Main". */
  label: string;
  /** Top of the sidebar, usually the app's logo link (and a close button for a mobile drawer). */
  header?: ReactNode;
  /** Between the header and the sections, such as a search button. */
  beforeNav?: ReactNode;
  /** Bottom of the sidebar, such as the signed-in user or the EPPIcenter logo. */
  footer?: ReactNode;
  /** Draws internal links, so an app can use its router's Link. Defaults to a plain <a>. */
  renderLink?: (props: SidebarLinkProps) => ReactNode;
  /** Called after any link or action is used, for example to close a mobile drawer. */
  onNavigate?: () => void;
  className?: string;
}

/**
 * The app's side navigation: a header, titled sections of links, actions and groups, and a footer.
 * It knows nothing about routing; the app marks which item is active and may supply its own link component.
 * Size and position it from the app's layout; it fills the height it is given and scrolls its sections.
 */
export function Sidebar({
  sections,
  label,
  header,
  beforeNav,
  footer,
  renderLink = (props) => <PlainLink {...props} />,
  onNavigate,
  className,
}: SidebarProps) {
  const baseId = useId();
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const { navRef, fadeTop, fadeBottom } = useScrollFades();

  const renderItem = (item: SidebarItem, path: string, sub: boolean): ReactNode => {
    const key = `${path}/${item.key ?? item.label}`;
    const icon = item.icon != null && (
      <span className="app-sidebar__icon" aria-hidden="true">
        {item.icon}
      </span>
    );
    const text = (
      <>
        <span className="app-sidebar__text">{item.label}</span>
        {/* The spaces keep the accessible name readable ("Proposals 3"); flex layout ignores them. */}
        {item.count != null && (
          <>
            {" "}
            <span className="app-sidebar__count">{item.count}</span>
          </>
        )}
        {item.badge != null && (
          <>
            {" "}
            {item.badge}
          </>
        )}
      </>
    );

    if (item.children && item.children.length > 0) {
      const childActive = item.children.some(isActiveDeep);
      const open = toggled[key] ?? childActive;
      const groupId = `${baseId}-group-${key.replace(/[^\w-]/g, "_")}`;
      return (
        <li key={key}>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={groupId}
            className={join("app-sidebar__link", childActive && "app-sidebar__link--active", sub && "app-sidebar__link--sub")}
            onClick={() => setToggled((prev) => ({ ...prev, [key]: !open }))}
          >
            {icon}
            {text}
            <svg
              className={join("app-sidebar__chevron", open && "app-sidebar__chevron--open")}
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 6l4 4 4-4" />
            </svg>
          </button>
          {open && (
            <ul id={groupId} className="app-sidebar__children">
              {item.children.map((child) => renderItem(child, key, true))}
            </ul>
          )}
        </li>
      );
    }

    const className = join("app-sidebar__link", item.active && "app-sidebar__link--active", sub && "app-sidebar__link--sub");

    if (item.href != null) {
      const current = item.active ? ("page" as const) : undefined;
      return (
        <li key={key}>
          {item.external ? (
            <a
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className={className}
              aria-current={current}
              onClick={onNavigate}
            >
              {icon}
              {text}
            </a>
          ) : (
            renderLink({
              href: item.href,
              className,
              "aria-current": current,
              onClick: onNavigate,
              children: (
                <>
                  {icon}
                  {text}
                </>
              ),
            })
          )}
        </li>
      );
    }

    if (item.onClick) {
      const onClick = item.onClick;
      return (
        <li key={key}>
          <button
            type="button"
            className={className}
            aria-expanded={item.expanded}
            aria-controls={item.controls}
            onClick={() => {
              onClick();
              onNavigate?.();
            }}
          >
            {icon}
            {text}
          </button>
        </li>
      );
    }

    return null;
  };

  return (
    <aside className={join("app-sidebar", className)}>
      {header != null && <div className="app-sidebar__header">{header}</div>}
      <div className="app-sidebar__nav-wrap">
        <div className={join("app-sidebar__fade app-sidebar__fade--top", fadeTop && "app-sidebar__fade--visible")} aria-hidden="true" />
        <nav ref={navRef} className="app-sidebar__nav" aria-label={label}>
          {beforeNav}
          {sections.map((section, index) => {
            const titleId = `${baseId}-section-${index}`;
            return (
              <div key={section.title ?? index} className="app-sidebar__section">
                {section.title && (
                  <div id={titleId} className="app-sidebar__section-title">
                    {section.title}
                  </div>
                )}
                <ul className="app-sidebar__list" aria-labelledby={section.title ? titleId : undefined}>
                  {section.items.map((item) => renderItem(item, String(index), false))}
                </ul>
              </div>
            );
          })}
        </nav>
        <div className={join("app-sidebar__fade app-sidebar__fade--bottom", fadeBottom && "app-sidebar__fade--visible")} aria-hidden="true" />
      </div>
      {footer != null && <div className="app-sidebar__footer">{footer}</div>}
    </aside>
  );
}

function PlainLink({ href, children, ...rest }: SidebarLinkProps) {
  return (
    <a href={href} {...rest}>
      {children}
    </a>
  );
}

function isActiveDeep(item: SidebarItem): boolean {
  return Boolean(item.active || item.children?.some(isActiveDeep));
}

/** Shows a fade at whichever end of the section list has more to scroll to. */
function useScrollFades() {
  const navRef = useRef<HTMLElement>(null);
  const [fadeTop, setFadeTop] = useState(false);
  const [fadeBottom, setFadeBottom] = useState(false);

  const update = useCallback(() => {
    const el = navRef.current;
    if (!el) return;
    const { scrollTop, scrollHeight, clientHeight } = el;
    setFadeTop(scrollTop > 1);
    setFadeBottom(scrollTop + clientHeight < scrollHeight - 1);
  }, []);

  useLayoutEffect(() => {
    const el = navRef.current;
    if (!el) return;
    update();
    el.addEventListener("scroll", update, { passive: true });
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    observer?.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      observer?.disconnect();
    };
  }, [update]);

  // Content height changes (a group opening) do not resize the nav, so check again after every render.
  useLayoutEffect(update);

  return { navRef, fadeTop, fadeBottom };
}
