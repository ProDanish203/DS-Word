import babelParser from "@babel/eslint-parser";
import globals from "globals";
import { config as baseConfig } from "./base.js";

const nestTypeScriptParserOptions = {
  requireConfigFile: false,
  babelOptions: {
    presets: ["@babel/preset-typescript"],
    plugins: [["@babel/plugin-proposal-decorators", { version: "legacy" }]],
  },
};

/**
 * ESLint flat config for NestJS / Node API workspaces.
 *
 * @type {import("eslint").Linter.Config[]}
 */
export const nestJsConfig = [
  ...baseConfig,
  {
    files: ["**/*.ts"],
    languageOptions: {
      parser: babelParser,
      parserOptions: nestTypeScriptParserOptions,
      globals: {
        ...globals.node,
      },
    },
  },
];
