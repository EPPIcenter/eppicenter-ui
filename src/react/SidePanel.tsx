import { useId, type HTMLAttributes, type ReactNode } from "react";
import { join } from "./classes";
import type { PanelTitleElement } from "./panel-title";

export interface SidePanelProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** What the panel shows, such as a Model run's id. Names the panel for screen readers. */
  title: ReactNode;
  /** The heading element for the title. Defaults to h2. */
  titleAs?: PanelTitleElement;
  /** A small uppercase label above the title, such as "Model run". */
  eyebrow?: ReactNode;
  /** Adds a close button in the header. */
  onClose?: () => void;
  /** The close button's accessible name. Defaults to "Close". */
  closeLabel?: string;
  /** Controls in the header, before the close button, such as a segmented control. */
  actions?: ReactNode;
  /** Pinned below the scrolling body, for the panel's actions. */
  footer?: ReactNode;
  /**
   * docked (default): a full-height column at the edge of a layout, with a left border and a shadow.
   * inline: a card inside the page flow, bordered all round, as wide as its grid cell.
   */
  variant?: "docked" | "inline";
  children?: ReactNode;
}

/**
 * A panel beside a list that shows one item more closely without leaving the list. It is not a dialog:
 * the page behind stays usable, and the app decides where it sits (give it a height and position).
 */
export function SidePanel({
  title,
  titleAs: Title = "h2",
  eyebrow,
  onClose,
  closeLabel = "Close",
  actions,
  footer,
  variant = "docked",
  className,
  children,
  ...rest
}: SidePanelProps) {
  const titleId = useId();
  return (
    <aside aria-labelledby={titleId} className={join("app-side-panel", variant === "inline" && "app-side-panel--inline", className)} {...rest}>
      <div className="app-side-panel__header">
        <div className="app-side-panel__heading">
          {eyebrow != null && <div className="app-side-panel__eyebrow">{eyebrow}</div>}
          <Title id={titleId} className="app-side-panel__title">
            {title}
          </Title>
        </div>
        {actions != null && <div className="app-side-panel__actions">{actions}</div>}
        {onClose && (
          <button type="button" className="app-side-panel__close" aria-label={closeLabel} onClick={onClose}>
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
              <path d="M5 5l10 10M15 5L5 15" />
            </svg>
          </button>
        )}
      </div>
      <div className="app-side-panel__body">{children}</div>
      {footer != null && <div className="app-side-panel__footer">{footer}</div>}
    </aside>
  );
}
