const { defineConfig, globalIgnores } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");
const prettierConfig = require("eslint-config-prettier/flat");
const globals = require("globals");

// A module's own files use relative paths; everyone else goes through its
// index.ts. That keeps each feature free to reorganise its insides.
const moduleBoundary = {
  group: ["@/src/modules/*/**"],
  message: "Import from the module's index: @/src/modules/<feature>.",
};
const sharedBoundary = {
  group: ["@/src/modules/*", "@/src/modules/*/**", "**/modules/*"],
  message: "Shared code must not depend on a feature module.",
};

module.exports = defineConfig([
  globalIgnores([
    "android/**",
    "ios/**",
    "dist/**",
    "web-build/**",
    "docs/**",
    "patches/**",
    "src/assets/**",
  ]),
  expoConfig,
  prettierConfig,
  {
    rules: {
      // Uzbek copy uses the apostrophe (o', g') inside JSX text.
      "react/no-unescaped-entities": "off",
      "react/display-name": "off",
      // Lazy screens and image sources use require() on purpose.
      "@typescript-eslint/no-require-imports": "off",
      // axios.create / axios.isAxiosError are the documented calls.
      "import/no-named-as-default-member": "off",
      "import/no-named-as-default": "off",
    },
  },
  {
    files: ["src/**/*.{ts,tsx}", "App.tsx"],
    rules: {
      "no-restricted-imports": ["error", { patterns: [moduleBoundary] }],
    },
  },
  {
    files: [
      "src/{components,hooks,services,context,theme,types,utils,constants}/**/*.{ts,tsx}",
    ],
    rules: {
      "no-restricted-imports": ["error", { patterns: [sharedBoundary] }],
    },
  },
  {
    files: ["src/modules/**/screens/**/*.tsx"],
    ignores: ["**/*.test.tsx"],
    rules: {
      "max-lines": ["warn", { max: 250, skipBlankLines: true, skipComments: true }],
    },
  },
  {
    files: ["**/*.test.{ts,tsx}"],
    languageOptions: { globals: globals.jest },
    // jest.mock() has to run before the import it replaces.
    rules: { "import/first": "off" },
  },
  {
    files: ["scripts/**", "plugins/**", "*.config.js"],
    languageOptions: { globals: globals.node },
  },
]);
