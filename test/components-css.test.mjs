// components.css must import every component stylesheet, or a component ships unstyled.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

const dir = new URL("../src/components/", import.meta.url);
const index = readFileSync(new URL("../src/components.css", import.meta.url), "utf8");

test("components.css imports each file in src/components/, and nothing else", () => {
  const files = readdirSync(dir).filter((f) => f.endsWith(".css")).sort();
  const imported = [...index.matchAll(/@import "\.\/components\/([^"]+)";/g)].map((m) => m[1]).sort();
  assert.deepEqual(imported, files);
});

test("each component stylesheet sits in the components layer", () => {
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".css"))) {
    const css = readFileSync(new URL(file, dir), "utf8");
    assert.match(css, /@layer components \{/, file);
  }
});
