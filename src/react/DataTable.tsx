import { useCallback, useLayoutEffect, useRef, useState, type KeyboardEvent, type Key, type MouseEvent, type ReactNode } from "react";
import { join } from "./classes";
import { toneClassName, type Tone } from "./tone";

export type SortDirection = "ascending" | "descending";

export interface DataTableColumn<T> {
  /** Identifies the column, and names the row field shown when there is no cell renderer. */
  key: string;
  label: ReactNode;
  /** Draws the cell. Without it the cell shows String(row[key]), and nothing for null or undefined. */
  cell?: (row: T) => ReactNode;
  /** Makes the header a button that reports clicks to sort.onChange. */
  sortable?: boolean;
  /** end right-aligns the column, for numbers. */
  align?: "start" | "end";
  /** Lets long text wrap; cells stay on one line otherwise. */
  wrap?: boolean;
  className?: string;
}

export interface DataTableSort {
  column: string | null;
  direction: SortDirection;
  onChange: (column: string, direction: SortDirection) => void;
}

export interface DataTableProps<T> {
  columns: ReadonlyArray<DataTableColumn<T>>;
  rows: ReadonlyArray<T>;
  getRowKey: (row: T) => Key;
  /** Accessible name of the table, such as "Model runs". */
  label: string;
  /** normal (default) or compact, for dense panels and cards. */
  density?: "normal" | "compact";
  /** The table shows this sort and reports header clicks; pass rows already in that order. */
  sort?: DataTableSort;
  /** Makes rows open on click, Enter or Space, and reachable with the arrow keys. */
  onRowClick?: (row: T) => void;
  /** Shown across all columns when there are no rows. */
  empty?: ReactNode;
  /** The row whose details are open elsewhere, such as in a SidePanel: marked with aria-current and an accent bar. */
  selectedRowKey?: Key;
  /** Tints a row with a tone's background, such as danger for a failing control. Return undefined for no tint. */
  getRowTone?: (row: T) => Tone | undefined;
  /** Extra classes for a row. */
  getRowClassName?: (row: T) => string | undefined;
  /** Accessible name for a row, when its cells alone do not name it well. */
  getRowAriaLabel?: (row: T) => string | undefined;
  className?: string;
}

// A click or key press on one of these, inside a clickable row, belongs to the control, not the row.
const CONTROLS = "a, button, input, select, textarea, label, summary, [role='button'], [role='checkbox'], [role='link'], [role='menuitem']";

/**
 * A table of rows. It draws and labels what it is given and leaves data work to the app: rows arrive
 * already sorted, filtered and paged, and sorting is reported through sort.onChange.
 */
export function DataTable<T>({
  columns,
  rows,
  getRowKey,
  label,
  density = "normal",
  sort,
  onRowClick,
  empty = "No rows",
  selectedRowKey,
  getRowTone,
  getRowClassName,
  getRowAriaLabel,
  className,
}: DataTableProps<T>) {
  const bodyRef = useRef<HTMLTableSectionElement>(null);
  const { scrollRef, moreStart, moreEnd } = useSideScroll();
  const [focusIndex, setFocusIndex] = useState(0);
  const tabbable = Math.min(focusIndex, Math.max(rows.length - 1, 0));

  const focusRow = (index: number) => {
    const next = Math.max(0, Math.min(index, rows.length - 1));
    setFocusIndex(next);
    bodyRef.current?.querySelectorAll<HTMLTableRowElement>(":scope > tr")[next]?.focus();
  };

  const onRowKeyDown = (event: KeyboardEvent<HTMLTableRowElement>, row: T, index: number) => {
    if (event.target !== event.currentTarget) return;
    const moves: Record<string, number> = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: rows.length - 1 };
    if (event.key in moves) {
      event.preventDefault();
      focusRow(moves[event.key]);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onRowClick?.(row);
    }
  };

  const onRowMouseClick = (event: MouseEvent<HTMLTableRowElement>, row: T, index: number) => {
    const control = (event.target as Element).closest(CONTROLS);
    if (control && event.currentTarget.contains(control)) return;
    setFocusIndex(index);
    onRowClick?.(row);
  };

  const cellClass = (column: DataTableColumn<T>) =>
    join(
      "app-table__cell",
      column.align === "end" && "app-table__cell--end",
      column.wrap && "app-table__cell--wrap",
      column.className,
    );

  return (
    <div
      ref={scrollRef}
      className={join(
        "app-table-scroll",
        moreStart && "app-table-scroll--more-start",
        moreEnd && "app-table-scroll--more-end",
        className,
      )}
    >
      <table aria-label={label} className={join("app-table", density === "compact" && "app-table--compact")}>
        <thead>
          <tr>
            {columns.map((column) => {
              const sorted = sort && sort.column === column.key ? sort.direction : undefined;
              const sortable = Boolean(column.sortable && sort);
              return (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={sorted}
                  className={join(cellClass(column), sortable && "app-table__cell--sortable")}
                  // The whole cell sorts on click; the button inside gives it focus and Enter, and its click bubbles here.
                  onClick={
                    sortable
                      ? () => sort!.onChange(column.key, sorted === "ascending" ? "descending" : "ascending")
                      : undefined
                  }
                >
                  {sortable ? (
                    <button type="button" className="app-table__sort">
                      {column.label}
                      <SortIcon direction={sorted} />
                    </button>
                  ) : (
                    column.label
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody ref={bodyRef}>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="app-table__cell app-table__empty">
                {empty}
              </td>
            </tr>
          ) : (
            rows.map((row, index) => {
              const key = getRowKey(row);
              const selected = selectedRowKey !== undefined && key === selectedRowKey;
              const tone = getRowTone?.(row);
              return (
                <tr
                  key={key}
                  aria-current={selected ? "true" : undefined}
                  aria-label={getRowAriaLabel?.(row)}
                  className={
                    join(
                      onRowClick && "app-table__row--clickable",
                      selected && "app-table__row--selected",
                      tone && "app-table__row--toned",
                      tone && toneClassName(tone),
                      getRowClassName?.(row),
                    ) || undefined
                  }
                  tabIndex={onRowClick ? (index === tabbable ? 0 : -1) : undefined}
                  onClick={onRowClick ? (event) => onRowMouseClick(event, row, index) : undefined}
                  onKeyDown={onRowClick ? (event) => onRowKeyDown(event, row, index) : undefined}
                >
                  {columns.map((column) => (
                    <td key={column.key} className={cellClass(column)}>
                      {column.cell ? column.cell(row) : display((row as Record<string, unknown>)[column.key])}
                    </td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

function display(value: unknown): string {
  return value == null ? "" : String(value);
}

function SortIcon({ direction }: { direction?: SortDirection }) {
  return (
    <svg
      className={join("app-table__sort-icon", direction && "app-table__sort-icon--active")}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {direction === "descending" ? <path d="M4 6l4 4 4-4" /> : direction === "ascending" ? <path d="M4 10l4-4 4 4" /> : <path d="M5 6.5L8 3.5l3 3M5 9.5l3 3 3-3" />}
    </svg>
  );
}

/** Tracks whether the table's box has more columns to scroll to on either side, for the edge fades. */
function useSideScroll() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [moreStart, setMoreStart] = useState(false);
  const [moreEnd, setMoreEnd] = useState(false);

  const update = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setMoreStart(scrollLeft > 1);
    setMoreEnd(scrollLeft + clientWidth < scrollWidth - 1);
  }, []);

  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    update();
    el.addEventListener("scroll", update, { passive: true });
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    observer?.observe(el);
    if (el.firstElementChild) observer?.observe(el.firstElementChild);
    return () => {
      el.removeEventListener("scroll", update);
      observer?.disconnect();
    };
  }, [update]);

  return { scrollRef, moreStart, moreEnd };
}
