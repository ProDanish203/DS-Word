import babelParser from "@babel/eslint-parser";
import js from "@eslint/js";
import eslintConfigPrettier from "eslint-config-prettier";
import turboPlugin from "eslint-plugin-turbo";
import onlyWarn from "eslint-plugin-only-warn";

const typeScriptParserOptions = {
  requireConfigFile: false,
  babelOptions: {
    presets: ["@babel/preset-typescript"],
  },
};

const tsxParserOptions = {
  requireConfigFile: false,
  babelOptions: {
    presets: ["@babel/preset-typescript"],
    plugins: ["@babel/plugin-syntax-jsx"],
  },
};

/**
 * Shared ESLint flat config for the monorepo.
 *
 * @type {import('eslint').Linter.Config[]}
 */
export const config = [
  {
    ignores: [
      "**/node_modules/**",
      "**/dist/**",
      "**/.next/**",
      "**/out/**",
      "**/build/**",
      "**/coverage/**",
      "**/.turbo/**",
    ],
  },
  js.configs.recommended,
  eslintConfigPrettier,
  {
    files: ["**/*.{ts,js,cjs}"],
    languageOptions: {
      parser: babelParser,
      parserOptions: typeScriptParserOptions,
    },
    plugins: {
      turbo: turboPlugin,
    },
    rules: {
      "turbo/no-undeclared-env-vars": "warn",
      "no-undef": "off",
      "no-unused-vars": "off",
    },
  },
  {
    files: ["**/*.{tsx,jsx}"],
    languageOptions: {
      parser: babelParser,
      parserOptions: tsxParserOptions,
    },
    plugins: {
      turbo: turboPlugin,
    },
    rules: {
      "turbo/no-undeclared-env-vars": "warn",
      "no-undef": "off",
      "no-unused-vars": "off",
    },
  },
  {
    files: ["**/*.{mjs,js,cjs,ts,tsx,jsx}"],
    plugins: {
      onlyWarn,
    },
  },
];
