// Reading tokens.css and measuring colours, shared by the token tests.
import { readFileSync } from "node:fs";

export const css = readFileSync(new URL("../src/tokens.css", import.meta.url), "utf8");

/** Each theme's name, colour scheme and RGB tokens (without the --app- prefix), in file order. */
export function parseThemes(source = css) {
  const themes = new Map();
  for (const block of source.matchAll(/((?::root|\[data-theme="[\w-]+"\])[^{]*)\{([^}]*)\}/g)) {
    const name = block[1].match(/data-theme="([\w-]+)"/)[1];
    const tokens = new Map();
    for (const [, key, r, g, b] of block[2].matchAll(/--app-([\w-]+):\s*(\d+) (\d+) (\d+);/g)) {
      tokens.set(key, [Number(r), Number(g), Number(b)]);
    }
    tokens.scheme = block[2].match(/color-scheme:\s*(\w+)/)?.[1] ?? "light";
    themes.set(name, tokens);
  }
  return themes;
}

/** sRGB 0-255 to linear 0-1. */
export const linear = (rgb) =>
  rgb.map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });

function luminance([r, g, b]) {
  const lin = (v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** WCAG contrast ratio between two RGB colours. */
export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
