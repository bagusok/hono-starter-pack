import { defineConfig } from "oxlint";

export default defineConfig({
  categories: {
    correctness: "warn",
    perf: "warn",
  },
  rules: {
    "no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
    "no-console": "warn",
    "typescript/no-explicit-any": "warn",
    "typescript/prefer-as-const": "error",
    "eslint/no-var": "error",
    "eslint/prefer-const": "error",
  },
  ignorePatterns: ["dist/", "node_modules/", "drizzle/", "coverage/", "*.config.ts"],
});
