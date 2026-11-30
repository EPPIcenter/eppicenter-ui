/**
 * Colours for chart series: things a chart tells apart without ranking them, such as one slice per
 * specimen type. Eight colours in a fixed order, checked in every theme for colour-blind readers by
 * test/series.test.mjs. Anything past them goes into one grey "Other"; a ninth colour is never made up.
 */

/** How many series colours there are. */
export const SERIES_COLOR_COUNT = 8;

/** How many series a scatter plot can colour: every pair is side by side there, and only the first three stay apart. */
export const SCATTER_SERIES_COUNT = 3;

/** The colour of the series that gathers everything past the last series colour. */
export const SERIES_OTHER_COLOR = "rgb(var(--app-series-other))";

/**
 * The colour of the series at `index` (0-based), as rgb(var(--app-series-N)). Pass a stable index, such
 * as the thing's place in its reference list, not its rank by size, so that sorting or filtering a chart
 * does not repaint what is left. Past the last colour it returns SERIES_OTHER_COLOR.
 */
export function seriesColor(index: number): string {
  if (!Number.isInteger(index) || index < 0 || index >= SERIES_COLOR_COUNT) return SERIES_OTHER_COLOR;
  return `rgb(var(--app-series-${index + 1}))`;
}

export interface FoldSeriesOptions<T> {
  /** The most entries to return, the "Other" entry included. */
  max: number;
  /** The size that decides which entries stay. */
  value: (item: T) => number;
  /** Builds the "Other" entry from the entries that did not fit. */
  other: (rest: T[]) => T;
}

/**
 * Keeps the largest entries and gathers the rest into one "Other" entry, so a chart never shows more
 * series than it has colours for. Kept entries stay in their original order and "Other" comes last.
 * Returns the items unchanged when they already fit.
 */
export function foldSeries<T>(items: readonly T[], { max, value, other }: FoldSeriesOptions<T>): T[] {
  if (items.length <= max) return [...items];
  const keep = Math.max(0, max - 1);
  const byValue = items.map((item, index) => ({ item, index })).sort((a, b) => value(b.item) - value(a.item) || a.index - b.index);
  const kept = new Set(byValue.slice(0, keep).map((entry) => entry.index));
  return [...items.filter((_, index) => kept.has(index)), other(items.filter((_, index) => !kept.has(index)))];
}
