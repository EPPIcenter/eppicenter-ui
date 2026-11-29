import { useId, type HTMLAttributes, type ReactNode } from "react";
import { join } from "./classes";
import type { PanelTitleElement } from "./panel-title";
import { toneClassName, type Tone } from "./tone";

export interface BannerProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** Defaults to info. */
  tone?: Tone;
  /** What state something is in, in a few words. Names the banner for screen readers. */
  title: ReactNode;
  /** The heading element for the title. Defaults to h2. */
  titleAs?: PanelTitleElement;
  /** Shown in a circle before the text, hidden from screen readers. */
  icon?: ReactNode;
  /** Buttons for what to do next, shown at the end (they wrap below the text when space runs out). */
  actions?: ReactNode;
  /** Why, and what happens next. */
  children?: ReactNode;
}

/**
 * A prominent message at the top of a page or section: the state something is in, why, and what to do.
 * Use SectionMessage for a quiet status line instead.
 */
export function Banner({
  tone = "info",
  title,
  titleAs: Title = "h2",
  icon,
  actions,
  className,
  children,
  ...rest
}: BannerProps) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className={join("app-banner", toneClassName(tone), className)} {...rest}>
      {icon != null && (
        <span className="app-banner__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <div className="app-banner__body">
        <Title id={titleId} className="app-banner__title">
          {title}
        </Title>
        {children != null && <div className="app-banner__text">{children}</div>}
      </div>
      {actions != null && <div className="app-banner__actions">{actions}</div>}
    </section>
  );
}
