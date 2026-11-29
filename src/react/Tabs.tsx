import { useId, useRef, type KeyboardEvent, type ReactNode } from "react";
import { join } from "./classes";

export interface TabItem<T extends string = string> {
  value: T;
  label: ReactNode;
  /** A number shown in a small neutral badge after the label, such as the items in that section. */
  count?: number;
  /** Anything else shown after the label, such as a Pill with the section's status. */
  badge?: ReactNode;
  disabled?: boolean;
}

export interface TabsProps<T extends string = string> {
  tabs: ReadonlyArray<TabItem<T>>;
  value: T;
  onChange: (value: T) => void;
  /** Accessible name of the tab list, such as "Study sections". */
  label: string;
  /** The selected tab's content. When given, it renders in a tab panel linked to the tab; omit it to render the panel yourself. */
  children?: ReactNode;
  className?: string;
  panelClassName?: string;
}

/**
 * Underline tabs. Only the selected tab is in the Tab order; the arrow keys, Home and End move between
 * tabs and select them, skipping disabled ones. The selected tab is drawn in the accent colour.
 */
export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
  children,
  className,
  panelClassName,
}: TabsProps<T>) {
  const baseId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const hasPanel = children !== undefined && children !== null;
  const tabId = (v: T) => `${baseId}-tab-${v}`;
  const panelId = `${baseId}-panel`;

  const enabled = tabs.filter((t) => !t.disabled);

  const select = (next: TabItem<T> | undefined) => {
    if (!next) return;
    onChange(next.value);
    listRef.current?.querySelector<HTMLElement>(`#${CSS.escape(tabId(next.value))}`)?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const at = enabled.findIndex((t) => t.value === value);
    const step = (by: number) => enabled[(at + by + enabled.length) % enabled.length];
    const moves: Record<string, () => TabItem<T> | undefined> = {
      ArrowRight: () => step(1),
      ArrowLeft: () => step(-1),
      Home: () => enabled[0],
      End: () => enabled[enabled.length - 1],
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    select(move());
  };

  return (
    <div className={join("app-tabs", className)}>
      <div ref={listRef} role="tablist" aria-label={label} className="app-tabs__list" onKeyDown={onKeyDown}>
        {tabs.map((t) => {
          const selected = t.value === value;
          return (
            <button
              key={t.value}
              id={tabId(t.value)}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={hasPanel && selected ? panelId : undefined}
              tabIndex={selected ? 0 : -1}
              disabled={t.disabled}
              className={join("app-tabs__tab", selected && "app-tabs__tab--active")}
              onClick={() => onChange(t.value)}
            >
              {t.label}
              {/* The spaces keep the accessible name readable ("Other analyses 2"); flex layout ignores them. */}
              {t.count != null && (
                <>
                  {" "}
                  <span className="app-tabs__count">{t.count}</span>
                </>
              )}
              {t.badge != null && (
                <>
                  {" "}
                  {t.badge}
                </>
              )}
            </button>
          );
        })}
      </div>
      {hasPanel && (
        <div
          id={panelId}
          role="tabpanel"
          aria-labelledby={tabId(value)}
          tabIndex={0}
          className={join("app-tabs__panel", panelClassName)}
        >
          {children}
        </div>
      )}
    </div>
  );
}
