import type { ReactNode } from "react";
import { Button } from "./Button";
import { join } from "./classes";

export interface PageErrorProps {
  title?: ReactNode;
  message: ReactNode;
  /** When given, shows a button that calls it. */
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

/** Stands in for a page or panel that failed to load. Announced as an alert. */
export function PageError({
  title = "Something went wrong",
  message,
  onRetry,
  retryLabel = "Try again",
  className,
}: PageErrorProps) {
  return (
    <div role="alert" className={join("app-panel-message", className)}>
      <p className="app-panel-message__title">{title}</p>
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
