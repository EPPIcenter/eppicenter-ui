import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { join } from "./classes";

export interface SegmentedOption<V extends string> {
  value: V;
  label: ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps<V extends string> {
  /** Names the group for screen readers, for example "Search for". */
  label: string;
  options: readonly SegmentedOption<V>[];
  value: V;
  onChange: (value: V) => void;
  /** Defaults to md. sm is compact, for toolbars. */
  size?: "md" | "sm";
  className?: string;
}

/**
 * A small set of mutually exclusive choices shown side by side, such as Upload or Adopt.
 * It is a radio group: Tab reaches the chosen option, and the arrow keys, Home and End move the choice.
 */
export function SegmentedControl<V extends string>({
  label,
  options,
  value,
  onChange,
  size = "md",
  className,
}: SegmentedControlProps<V>) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const enabled = options.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0);
  const selected = options.findIndex((o) => o.value === value);
  // The chosen option takes Tab; if none is chosen, the first enabled one does.
  const tabStop = selected >= 0 && !options[selected]?.disabled ? selected : (enabled[0] ?? -1);

  function move(event: KeyboardEvent<HTMLButtonElement>, from: number) {
    const at = enabled.indexOf(from);
    let next: number | undefined;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = enabled[(at + 1) % enabled.length];
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = enabled[(at - 1 + enabled.length) % enabled.length];
    else if (event.key === "Home") next = enabled[0];
    else if (event.key === "End") next = enabled[enabled.length - 1];
    if (next === undefined) return;
    event.preventDefault();
    const option = options[next];
    if (option === undefined) return;
    refs.current[next]?.focus();
    if (option.value !== value) onChange(option.value);
  }

  return (
    <div role="radiogroup" aria-label={label} className={join("app-segmented", size === "sm" && "app-segmented--sm", className)}>
      {options.map((option, index) => {
        const checked = option.value === value;
        return (
          <button
            key={option.value}
            ref={(el) => {
              refs.current[index] = el;
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            disabled={option.disabled}
            tabIndex={index === tabStop ? 0 : -1}
            className={join("app-segmented__option", checked && "app-segmented__option--checked")}
            onClick={() => {
              if (!checked) onChange(option.value);
            }}
            onKeyDown={(event) => move(event, index)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
