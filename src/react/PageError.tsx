import type { ReactNode } from "react";
import { Button } from "./Button";
import { join } from "./classes";
import type { PanelTitleElement } from "./panel-title";

export interface PageErrorProps {
  title?: ReactNode;
  message: ReactNode;
  /** When given, shows a button that calls it. */
  onRetry?: () => void;
  retryLabel?: string;
  /** The title's element: p (default), or h2 to h4 when the error stands in for a page or section with a heading. */
  titleAs?: PanelTitleElement;
  className?: string;
}

/** Stands in for a page or panel that failed to load. Announced as an alert. */
export function PageError({
  title = "Something went wrong",
  message,
  onRetry,
  retryLabel = "Try again",
  titleAs: Title = "p",
  className,
}: PageErrorProps) {
  return (
    <div role="alert" className={join("app-panel-message", className)}>
      <Title className="app-panel-message__title">{title}</Title>
      <p className="app-panel-message__description">{message}</p>
      {onRetry && (
        <div className="app-panel-message__actions">
          <Button variant="secondary" onClick={onRetry}>
            {retryLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
