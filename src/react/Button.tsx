import type { ButtonHTMLAttributes, ReactNode } from "react";

export const BUTTON_VARIANTS = ["primary", "secondary", "ghost", "danger"] as const;

/**
 * primary: the main action on a page or dialog. secondary: other actions.
 * ghost: low-emphasis actions in toolbars and rows. danger: actions that delete or cannot be undone.
 */
export type ButtonVariant = (typeof BUTTON_VARIANTS)[number];

/** The classes of a button, for elements that should look like one, such as a router link. */
export function buttonClassName(
  variant: ButtonVariant = "primary",
  options?: { loading?: boolean; className?: string },
): string {
  return [
    "app-button",
    `app-button--${variant}`,
    options?.loading ? "app-button--loading" : "",
    options?.className,
  ]
    .filter(Boolean)
    .join(" ");
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  /** Shows a spinner and disables the button while an action runs. */
  loading?: boolean;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  loading = false,
  disabled,
  className,
  type = "button",
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClassName(variant, { loading, className })}
      {...rest}
    >
      {loading && <Spinner />}
      {children}
    </button>
  );
}

function Spinner() {
  return (
    <svg className="app-button__spinner" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden>
      <circle opacity="0.25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path
        opacity="0.75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}
