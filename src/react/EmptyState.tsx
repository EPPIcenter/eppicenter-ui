import type { ReactNode } from "react";
import { join } from "./classes";
import type { PanelTitleElement } from "./panel-title";

export interface EmptyStateProps {
  title: ReactNode;
  description?: ReactNode;
  /** Usually a Button or a link styled with buttonClassName(). */
  action?: ReactNode;
  /** The title's element: p (default), or h2 to h4 when the empty state stands in for a section with a heading. */
  titleAs?: PanelTitleElement;
  className?: string;
}

/** Stands in for a list or page that has nothing to show yet. */
export function EmptyState({ title, description, action, titleAs: Title = "p", className }: EmptyStateProps) {
  return (
    <div className={join("app-panel-message", className)}>
      <Title className="app-panel-message__title">{title}</Title>
      {description != null && <p className="app-panel-message__description">{description}</p>}
      {action != null && <div className="app-panel-message__actions">{action}</div>}
    </div>
  );
}
