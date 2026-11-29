import type { ButtonHTMLAttributes, ReactNode } from "react";
import { join } from "./classes";

export interface FilterChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "value" | "children"> {
  /** The filter's name, such as Tags or Tool. */
  label: ReactNode;
  /** What the filter is set to, such as northmere or Any tool. */
  value?: ReactNode;
  /** The filter is in effect: drawn in the accent tint. */
  active?: boolean;
  /** Adds a remove button after the chip. */
  onRemove?: () => void;
  /** The remove button's accessible name. Defaults to "Remove <label> filter" when label is text. */
  removeLabel?: string;
  /** Draws the chip that adds a filter: a dashed outline and a plus sign. */
  add?: boolean;
}

/**
 * One filter in a filter bar. Its body is a button when given onClick (to open the app's own picker,
 * with aria-haspopup and aria-expanded passed through), and plain text otherwise.
 */
export function FilterChip({
  label,
  value,
  active = false,
  onRemove,
  removeLabel,
  add = false,
  className,
  onClick,
  ...rest
}: FilterChipProps) {
  const content = (
    <>
      {add && <Plus />}
      <span className="app-chip__label">{label}</span>
      {value != null && (
        <>
          {/* A space, so screen readers say "Tool Any tool", not "ToolAny tool"; flex layout hides it. */}{" "}
          <span className="app-chip__value">{value}</span>
        </>
      )}
    </>
  );
  const removeName = removeLabel ?? (typeof label === "string" ? `Remove ${label} filter` : "Remove filter");
  return (
    <span className={join("app-chip", active && "app-chip--active", add && "app-chip--add", className)}>
      {onClick ? (
        <button type="button" className="app-chip__body" onClick={onClick} {...rest}>
          {content}
        </button>
      ) : (
        <span className="app-chip__body">{content}</span>
      )}
      {onRemove && (
        <button type="button" className="app-chip__remove" aria-label={removeName} onClick={onRemove}>
          <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
            <path d="M3 3l6 6M9 3L3 9" />
          </svg>
        </button>
      )}
    </span>
  );
}

function Plus() {
  return (
    <svg className="app-chip__plus" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
      <path d="M6 2.5v7M2.5 6h7" />
    </svg>
  );
}
