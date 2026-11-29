import type { ReactNode } from "react";
import { join } from "./classes";

export interface EmptyStateProps {
  title: ReactNode;
  description?: ReactNode;
  /** Usually a Button or a link styled with buttonClassName(). */
  action?: ReactNode;
  className?: string;
}

/** Stands in for a list or page that has nothing to show yet. */
export function EmptyState({ title, description, action, className }: EmptyStateProps) {
  return (
    <div className={join("app-panel-message", className)}>
      <p className="app-panel-message__title">{title}</p>
      {description != null && <p className="app-panel-message__description">{description}</p>}
      {action != null && <div className="app-panel-message__actions">{action}</div>}
    </div>
  );
}
