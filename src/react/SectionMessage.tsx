import type { ReactNode } from "react";
import { join } from "./classes";

export interface SectionMessageProps {
  message: ReactNode;
  /** loading is announced politely; error is announced at once and drawn in the danger colour. */
  variant?: "loading" | "error";
  /** center (default): a padded, centred block. start: no padding, left-aligned, for a line inside a dense section. */
  align?: "center" | "start";
  className?: string;
}

/** A short status line inside a section or tab, such as "Loading timeline…". */
export function SectionMessage({ message, variant = "loading", align = "center", className }: SectionMessageProps) {
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={join(
        "app-section-message",
        variant === "error" && "app-section-message--error",
        align === "start" && "app-section-message--start",
        className,
      )}
    >
      {message}
    </div>
  );
}
