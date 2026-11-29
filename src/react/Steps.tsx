import type { OlHTMLAttributes, ReactNode } from "react";
import { join } from "./classes";

export interface StepsProps extends Omit<OlHTMLAttributes<HTMLOListElement>, "children"> {
  /** The name of each step, in order. */
  steps: readonly ReactNode[];
  /** Index of the current step. Steps before it are done. Pass steps.length when every step is done. */
  current: number;
  /** horizontal (default) puts steps in a row; vertical stacks them, for narrow spaces or long names. */
  orientation?: "horizontal" | "vertical";
}

type StepState = "done" | "current" | "upcoming";

/**
 * Where a multi-step task stands: done steps, the current one, and those to come.
 * Each step says its state in words, so it never depends on colour.
 */
export function Steps({
  steps,
  current,
  orientation = "horizontal",
  className,
  "aria-label": ariaLabel = "Progress",
  ...rest
}: StepsProps) {
  return (
    <ol
      aria-label={ariaLabel}
      className={join("app-steps", orientation === "vertical" && "app-steps--vertical", className)}
      {...rest}
    >
      {steps.map((label, index) => {
        const state: StepState = index < current ? "done" : index === current ? "current" : "upcoming";
        return (
          // Steps are positional and never reorder, so the index is a stable key.
          <li key={index} className={`app-steps__step app-steps__step--${state}`} aria-current={state === "current" ? "step" : undefined}>
            <span className="app-steps__marker" aria-hidden="true">
              {state === "done" ? <Check /> : index + 1}
            </span>
            <span className="app-steps__text">
              <span className="app-steps__state">{stateLabel(state, index)}</span>
              <span className="app-steps__label">{label}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function stateLabel(state: StepState, index: number): string {
  if (state === "done") return "Done";
  if (state === "current") return "Current step";
  return `Step ${index + 1}`;
}

function Check() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 13l4 4L19 7" />
    </svg>
  );
}
