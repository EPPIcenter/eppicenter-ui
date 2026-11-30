// The chart series colours (--app-series-1 to 8) stay tellable apart in every theme, including for
// colour-blind readers. Distances are in OKLab (Ottosson 2020) ×100; colour blindness is simulated
// with Machado, Oliveira & Fernandes (2009) at full severity, in linear RGB.
import assert from "node:assert/strict";
import { test } from "node:test";
import { contrast, linear, parseThemes } from "./tokens.mjs";

const SERIES = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `series-${n}`);
/** OKLCH lightness a mark needs to stand off the surface without glaring, by colour scheme. */
const LIGHTNESS_BAND = { light: [0.43, 0.78], dark: [0.48, 0.7] };
/** Below this OKLCH chroma a hue reads as grey. */
const CHROMA_FLOOR = 0.1;
/** Smallest distance between neighbouring series as a red-weak or green-weak reader sees them. */
const CVD_MIN = 8;
/** Smallest distance between neighbouring series with full colour vision. */
const NORMAL_MIN = 15;
/** Scatter plots put every pair side by side; this many leading series stay apart in every pair. */
const SCATTER_SERIES = 3;

const MACHADO = {
  protan: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deutan: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
};

function oklab([r, g, b]) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function simulate(lin, kind) {
  const clamp = (c) => Math.max(0, Math.min(1, c));
  return MACHADO[kind].map((row) => clamp(row[0] * lin[0] + row[1] * lin[1] + row[2] * lin[2]));
}

/** OKLab distance ×100 between two RGB colours, as seen with full colour vision or a simulated deficiency. */
function distance(a, b, kind) {
  const see = (rgb) => oklab(kind ? simulate(linear(rgb), kind) : linear(rgb));
  const [p, q] = [see(a), see(b)];
  return 100 * Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
}

const cvdDistance = (a, b) => Math.min(distance(a, b, "protan"), distance(a, b, "deutan"));

function pairs(n, all) {
  const out = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (all || j === i + 1) out.push([i, j]);
  return out;
}

const themes = parseThemes();

for (const [name, tokens] of themes) {
  const colours = SERIES.map((key) => tokens.get(key));
  const label = (i) => SERIES[i];

  test(`${name}: series colours sit in the lightness band and are not greyish`, () => {
    const [lo, hi] = LIGHTNESS_BAND[tokens.scheme];
    const failures = [];
    colours.forEach((rgb, i) => {
      const [L, a, b] = oklab(linear(rgb));
      if (L < lo || L > hi) failures.push(`${label(i)} lightness ${L.toFixed(3)} outside ${lo}-${hi}`);
      if (Math.hypot(a, b) < CHROMA_FLOOR) failures.push(`${label(i)} chroma ${Math.hypot(a, b).toFixed(3)}`);
    });
    assert.deepEqual(failures, []);
  });

  test(`${name}: neighbouring series are tellable apart, with and without colour blindness`, () => {
    const failures = [];
    for (const [i, j] of pairs(colours.length, false)) {
      const cvd = cvdDistance(colours[i], colours[j]);
      const normal = distance(colours[i], colours[j]);
      if (cvd < CVD_MIN) failures.push(`${label(i)}/${label(j)} colour-blind ${cvd.toFixed(1)}`);
      if (normal < NORMAL_MIN) failures.push(`${label(i)}/${label(j)} full vision ${normal.toFixed(1)}`);
    }
    assert.deepEqual(failures, []);
  });

  test(`${name}: the first ${SCATTER_SERIES} series are tellable apart in every pair, for scatter plots`, () => {
    const failures = [];
    for (const [i, j] of pairs(SCATTER_SERIES, true)) {
      const cvd = cvdDistance(colours[i], colours[j]);
      const normal = distance(colours[i], colours[j]);
      if (cvd < CVD_MIN) failures.push(`${label(i)}/${label(j)} colour-blind ${cvd.toFixed(1)}`);
      if (normal < NORMAL_MIN) failures.push(`${label(i)}/${label(j)} full vision ${normal.toFixed(1)}`);
    }
    assert.deepEqual(failures, []);
  });

  test(`${name}: "Other" is greyer than every series and tellable apart from each`, () => {
    const other = tokens.get("series-other");
    const [, oa, ob] = oklab(linear(other));
    assert.ok(Math.hypot(oa, ob) < CHROMA_FLOOR, "series-other should read as grey");
    const failures = colours
      .map((rgb, i) => [label(i), distance(rgb, other)])
      .filter(([, d]) => d < NORMAL_MIN)
      .map(([key, d]) => `${key} ${d.toFixed(1)}`);
    assert.deepEqual(failures, []);
  });
}

test("high-contrast: every series colour has 3:1 contrast on the card, so marks need no labels to be seen", () => {
  const tokens = themes.get("high-contrast");
  const failures = SERIES.map((key) => [key, contrast(tokens.get(key), tokens.get("card"))])
    .filter(([, ratio]) => ratio < 3)
    .map(([key, ratio]) => `${key} ${ratio.toFixed(2)}`);
  assert.deepEqual(failures, []);
});
