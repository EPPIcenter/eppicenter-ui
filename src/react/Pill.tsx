import type { HTMLAttributes, ReactNode } from "react";
import { join } from "./classes";
import { toneClassName, type Tone } from "./tone";

export interface PillProps extends HTMLAttributes<HTMLSpanElement> {
  /** Defaults to neutral. */
  tone?: Tone;
  /**
   * tint (the default) puts the tone's text on a pale wash of its colour. solid fills the pill with the
   * tone's text colour and writes in the card colour, for a state that must stand out, such as Archived
   * or Exhausted at the top of a record. Both pairs meet WCAG AA in every theme.
   */
  variant?: "tint" | "solid";
  /** Shown before the label, at 12 px; hidden from screen readers, so the label must say everything. */
  icon?: ReactNode;
  /** Adds a remove button after the label, for a tag the user can take off. */
  onRemove?: () => void;
  /** Accessible name of the remove button; name the thing removed, such as "Remove tag northmere". Defaults to "Remove". */
  removeLabel?: string;
  children: ReactNode;
}

/** A small rounded label for a status (Pass, Held, Fail) or a category (Specimen, Study). */
export function Pill({ tone = "neutral", variant = "tint", icon, onRemove, removeLabel = "Remove", className, children, ...rest }: PillProps) {
  return (
    <span
      className={join(
        "app-pill",
        toneClassName(tone),
        variant === "solid" && "app-pill--solid",
        icon != null && "app-pill--with-icon",
        onRemove && "app-pill--removable",
        className,
      )}
      {...rest}
    >
      {icon != null && (
        <span className="app-pill__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      {children}
      {onRemove && (
        <button type="button" className="app-pill__remove" aria-label={removeLabel} onClick={onRemove}>
          <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
            <path d="M3 3l6 6M9 3L3 9" />
          </svg>
        </button>
      )}
    </span>
  );
}
