import type { HTMLAttributes, ReactNode } from "react";
import { join } from "./classes";
import { toneClassName, type Tone } from "./tone";

export interface PillProps extends HTMLAttributes<HTMLSpanElement> {
  /** Defaults to neutral. */
  tone?: Tone;
  /** Shown before the label, at 12 px; hidden from screen readers, so the label must say everything. */
  icon?: ReactNode;
  children: ReactNode;
}

/** A small rounded label for a status (Pass, Held, Fail) or a category (Specimen, Study). */
export function Pill({ tone = "neutral", icon, className, children, ...rest }: PillProps) {
  return (
    <span className={join("app-pill", toneClassName(tone), icon != null && "app-pill--with-icon", className)} {...rest}>
      {icon != null && (
        <span className="app-pill__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      {children}
    </span>
  );
}
