import { describe, expect, it } from "vitest";
import { foldSeries, SERIES_COLOR_COUNT, SERIES_OTHER_COLOR, seriesColor } from "../../src/react";

describe("seriesColor", () => {
  it("gives the series colours in order", () => {
    expect(seriesColor(0)).toBe("rgb(var(--app-series-1))");
    expect(seriesColor(SERIES_COLOR_COUNT - 1)).toBe("rgb(var(--app-series-8))");
  });

  it("gives the Other colour past the last series colour, never a made-up one", () => {
    expect(seriesColor(SERIES_COLOR_COUNT)).toBe(SERIES_OTHER_COLOR);
    expect(seriesColor(-1)).toBe(SERIES_OTHER_COLOR);
    expect(seriesColor(1.5)).toBe(SERIES_OTHER_COLOR);
  });
});

describe("foldSeries", () => {
  const entry = (name: string, value: number) => ({ name, value });
  const options = {
    value: (e: { value: number }) => e.value,
    other: (rest: Array<{ value: number }>) => entry("Other", rest.reduce((sum, e) => sum + e.value, 0)),
  };

  it("returns the entries unchanged when they fit", () => {
    const items = [entry("a", 1), entry("b", 2)];
    expect(foldSeries(items, { ...options, max: 2 })).toEqual(items);
  });

  it("keeps the largest entries in their original order and gathers the rest into Other", () => {
    const items = [entry("a", 5), entry("b", 1), entry("c", 9), entry("d", 2), entry("e", 7)];
    expect(foldSeries(items, { ...options, max: 3 })).toEqual([entry("c", 9), entry("e", 7), entry("Other", 8)]);
    expect(foldSeries(items, { ...options, max: 4 })).toEqual([entry("a", 5), entry("c", 9), entry("e", 7), entry("Other", 3)]);
  });

  it("breaks ties by original order", () => {
    const items = [entry("a", 1), entry("b", 1), entry("c", 1)];
    expect(foldSeries(items, { ...options, max: 2 })).toEqual([entry("a", 1), entry("Other", 2)]);
  });
});
