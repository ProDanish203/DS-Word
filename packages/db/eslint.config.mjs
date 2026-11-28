import { nestJsConfig } from "@ds-word/eslint-config/nest-js";

/** @type {import("eslint").Linter.Config[]} */
export default [
  ...nestJsConfig,
  {
    ignores: ["src/generated/**"],
  },
];
