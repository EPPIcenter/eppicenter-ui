// The built components must leave React to the app: two copies of React break hooks.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const ALLOWED = new Set(["react", "react/jsx-runtime", "react-dom"]);
const js = readFileSync(new URL("../dist/react.js", import.meta.url), "utf8");

test("dist/react.js imports only React, and bundles none of it", () => {
  const imports = [...js.matchAll(/^import .* from "([^"]+)";$/gm)].map((m) => m[1]);
  assert.ok(imports.length > 0, "no imports found; did the output format change?");
  assert.deepEqual([...new Set(imports)].filter((spec) => !ALLOWED.has(spec)), []);
  assert.doesNotMatch(js, /react-dom\.(production|development)|__CLIENT_INTERNALS/);
});
