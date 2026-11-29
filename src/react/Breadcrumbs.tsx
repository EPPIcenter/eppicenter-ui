import type { ReactNode } from "react";
import { join } from "./classes";

export interface BreadcrumbItem {
  label: ReactNode;
  /** Where the crumb leads. The last item is the current page and is never a link. */
  href?: string;
}

/** What renderLink receives; spread everything but href onto the app's link component. */
export interface BreadcrumbLinkProps {
  href: string;
  className: string;
  children: ReactNode;
}

export interface BreadcrumbsProps {
  /** From the top of the hierarchy down to the current page. */
  items: ReadonlyArray<BreadcrumbItem>;
  /** Accessible name of the navigation. Defaults to "Breadcrumb". */
  label?: string;
  /** Draws a link with the app's own link component. Defaults to a plain <a>. */
  renderLink?: (props: BreadcrumbLinkProps) => ReactNode;
  className?: string;
}

/**
 * Where the current page sits: a bar of links up the hierarchy, ending in the current page.
 * Like Sidebar, it knows nothing about routing; pass renderLink to use the app's link component.
 */
export function Breadcrumbs({
  items,
  label = "Breadcrumb",
  renderLink = (props) => <PlainLink {...props} />,
  className,
}: BreadcrumbsProps) {
  const last = items.length - 1;
  return (
    <nav aria-label={label} className={join("app-breadcrumbs", className)}>
      <ol className="app-breadcrumbs__list">
        {items.map((item, index) => {
          const current = index === last;
          return (
            // Crumbs are positional and never reorder, so the index is a stable key.
            <li key={index} className="app-breadcrumbs__item">
              {current || item.href === undefined ? (
                <span
                  className={current ? "app-breadcrumbs__current" : "app-breadcrumbs__text"}
                  aria-current={current ? "page" : undefined}
                >
                  {item.label}
                </span>
              ) : (
                renderLink({ href: item.href, className: "app-breadcrumbs__link", children: item.label })
              )}
              {!current && (
                <span className="app-breadcrumbs__separator" aria-hidden="true">
                  ›
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function PlainLink({ href, children, ...rest }: BreadcrumbLinkProps) {
  return (
    <a href={href} {...rest}>
      {children}
    </a>
  );
}
