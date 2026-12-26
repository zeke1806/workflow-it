// Règles de lint tirées de CU Archi (references/code.md, references/services.md et references/profils/typescript.md).
// Modèle à copier et à adapter (`@projet`, librairies) : chaque projet garde ensuite sa propre configuration.
import js from "@eslint/js";
import tseslint from "typescript-eslint";

const externalLibraries = [
  {
    group: ["express", "better-sqlite3", "@tanstack/*"],
    message: "Librairie externe : à encapsuler dans un adapter.",
  },
];

const insideOut = [
  {
    group: ["**/routes/**", "**/components/**", "**/pages/**"],
    message: "Un service ne dépend pas de l'infra ni des vues.",
  },
  {
    group: ["express", "react", "react-dom", "@tanstack/*"],
    message: "Un service ne connaît ni Express ni React.",
  },
];

export default tseslint.config(
  {
    ignores: [
      "**/node_modules/**",
      "**/dist/**",
      "**/storybook-static/**",
      "**/.tanstack/**",
      "**/routeTree.gen.ts",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    // Code : classes interdites, immutabilité, lisibilité.
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "ClassDeclaration",
          message:
            "Pas de classe, sauf besoin strictement technique non contournable.",
        },
        {
          selector: "ClassExpression",
          message:
            "Pas de classe, sauf besoin strictement technique non contournable.",
        },
      ],
      "no-param-reassign": ["error", { props: true }],
      "prefer-const": "error",
      "no-var": "error",
      eqeqeq: "error",
      "no-else-return": "error",
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
    },
  },
  {
    files: ["scripts/**/*.mjs"],
    languageOptions: { globals: { process: "readonly", console: "readonly" } },
  },
  {
    // Code : 2 arguments maximum, au-delà un objet.
    files: ["apps/*/src/**/*.{ts,tsx}", "packages/core/src/**/*.ts"],
    rules: { "max-params": ["error", 2] },
  },
  {
    // Architecture : librairie externe seulement dans un adapter.
    files: ["apps/*/src/**/*.{ts,tsx}"],
    ignores: [
      "**/services/adapters/**",
      "**/routes/**",
      "**/app.ts",
      "**/router.tsx",
      "**/index.ts",
      "**/*.stories.tsx",
      "**/*-story-fixtures.ts",
      "**/*-demo-fixtures.tsx",
    ],
    rules: { "no-restricted-imports": ["error", { patterns: externalLibraries }] },
  },
  {
    // Architecture : sens des dépendances contrats ← services ← bords.
    files: ["apps/*/src/services/**/*.ts", "packages/core/src/**/*.ts"],
    ignores: ["**/services/adapters/**"],
    rules: { "no-restricted-imports": ["error", { patterns: insideOut }] },
  },
  {
    // Architecture : core ne dépend d'aucune app.
    files: ["packages/core/src/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            ...insideOut,
            {
              group: ["**/apps/**", "@projet/api", "@projet/web"],
              message: "core ne dépend d'aucune app.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["tests/**/*.{ts,tsx}", "**/*.stories.tsx"],
    rules: { "no-restricted-imports": "off" },
  },
);
