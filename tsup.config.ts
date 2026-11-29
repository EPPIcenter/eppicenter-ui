import { defineConfig } from "tsup";

// Builds @eppicenter/ui/react into dist/. dist/ is committed, because apps install this package from Git
// and a Git install does not reliably run a build step. CI fails if dist/ is out of date.
export default defineConfig({
  entry: { react: "src/react/index.ts" },
  format: ["esm"],
  dts: true,
  clean: true,
  sourcemap: false,
  external: ["react", "react/jsx-runtime", "react-dom"],
});
