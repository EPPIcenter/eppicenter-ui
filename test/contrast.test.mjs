// Every theme defines the same tokens, and every text pair an app draws meets WCAG AA (4.5:1).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const css = readFileSync(new URL("../src/tokens.css", import.meta.url), "utf8");
const AA = 4.5;

function parseThemes(source) {
  const themes = new Map();
  for (const block of source.matchAll(/((?::root|\[data-theme="[\w-]+"\])[^{]*)\{([^}]*)\}/g)) {
    const name = block[1].match(/data-theme="([\w-]+)"/)[1];
    const tokens = new Map();
    for (const [, key, r, g, b] of block[2].matchAll(/--app-([\w-]+):\s*(\d+) (\d+) (\d+);/g)) {
      tokens.set(key, [Number(r), Number(g), Number(b)]);
    }
    themes.set(name, tokens);
  }
  return themes;
}

function luminance([r, g, b]) {
  const lin = (v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// A fill at `alpha` over `under`, as rgb(var(--fill) / alpha) draws it.
const over = (fill, alpha, under) => fill.map((v, i) => Math.round(v * alpha + under[i] * (1 - alpha)));

// [foreground, background, where it appears]. A background is a token name or a function of the theme.
const PAIRS = [
  ...["text", "text-muted"].flatMap((fg) =>
    ["card", "bg", "surface"].map((bg) => [fg, bg, "body and secondary text"]),
  ),
  ...["card", "bg", "surface"].map((bg) => ["accent", bg, "links and active tabs"]),
  ["accent-hover", "card", "hovered links"],
  ["on-accent", "accent", "primary button label"],
  ["on-accent", "accent-hover", "hovered primary button label"],
  ["accent-on-tint", "accent-muted", "active navigation item, selected chip"],
  ["badge", "badge-bg", "count badges"],
  ["on-danger", "danger", "destructive button label"],
  ["on-danger", "danger-hover", "hovered destructive button label"],
  ["selection-fg", "selection-bg", "selected text"],
  ...[
    ["success-text", "trend-up", 0.1],
    ["danger-text", "trend-down", 0.1],
    ["warning-text", "standard", 0.12],
    ["info-text", "info", 0.1],
    ...[1, 2, 3, 4, 5, 6].map((n) => [`category-${n}-text`, `category-${n}`, 0.12]),
  ].flatMap(([fg, fill, alpha]) => [
    [fg, "card", "status or category text on a card"],
    [fg, "bg", "status or category text on the page"],
    ...["card", "bg", "surface"].map((under) => [
      fg,
      (t) => over(t.get(fill), alpha, t.get(under)),
      `pill (${fill} at ${alpha} over ${under})`,
    ]),
  ]),
  ["warning-text", "standard-muted", "warning banner"],
];

const themes = parseThemes(css);

test("tokens.css defines the eight themes", () => {
  assert.deepEqual([...themes.keys()], ["light", "dark", "sepia", "high-contrast", "ocean", "warm-dark", "forest", "rose"]);
});

test("every theme defines the same tokens as light", () => {
  const expected = [...themes.get("light").keys()].sort();
  for (const [name, tokens] of themes) {
    assert.deepEqual([...tokens.keys()].sort(), expected, `theme ${name}`);
  }
});

for (const [name, tokens] of themes) {
  test(`${name}: text pairs meet WCAG AA`, () => {
    const failures = [];
    for (const [fg, bg, where] of PAIRS) {
      const back = typeof bg === "function" ? bg(tokens) : tokens.get(bg);
      const ratio = contrast(tokens.get(fg), back);
      if (ratio < AA) {
        failures.push(`${fg} on ${typeof bg === "function" ? "tint" : bg} (${where}): ${ratio.toFixed(2)}`);
      }
    }
    assert.deepEqual(failures, []);
  });
}

// Tones, read from the CSS that components use: each tone's text, and body text, on the tone's
// own background, with that background laid over the card, the page and the surface colour.
const toneCss = readFileSync(new URL("../src/components/tone.css", import.meta.url), "utf8");
const tones = [...toneCss.matchAll(/\.app-tone-([\w-]+) \{([^}]*)\}/g)].map(([, tone, body]) => {
  const text = body.match(/--app-tone-text: var\(--app-([\w-]+)\);/)[1];
  const bg = body.match(/--app-tone-bg: rgb\(var\(--app-([\w-]+)\)(?: \/ ([\d.]+))?\);/);
  return { tone, text, fill: bg[1], alpha: bg[2] ? Number(bg[2]) : 1 };
});

test("tone.css defines every tone", () => {
  assert.deepEqual(
    tones.map((t) => t.tone),
    ["success", "danger", "warning", "info", "neutral", ...[1, 2, 3, 4, 5, 6].map((n) => `category-${n}`)],
  );
});

for (const [name, tokens] of themes) {
  test(`${name}: tone text and body text meet WCAG AA on every tone's background`, () => {
    const failures = [];
    for (const { tone, text, fill, alpha } of tones) {
      for (const under of ["card", "bg", "surface"]) {
        const back = over(tokens.get(fill), alpha, tokens.get(under));
        const ratio = contrast(tokens.get(text), back);
        if (ratio < AA) failures.push(`${tone} over ${under}: ${ratio.toFixed(2)}`);
        // A banner puts body text, not only the tone's text, on the tone's background.
        const body = contrast(tokens.get("text"), back);
        if (body < AA) failures.push(`body text on ${tone} over ${under}: ${body.toFixed(2)}`);
      }
    }
    assert.deepEqual(failures, []);
  });
}
