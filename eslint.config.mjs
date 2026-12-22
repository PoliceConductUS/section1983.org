import { defineConfig } from "eslint/config";
import eslintPluginAstro from "eslint-plugin-astro";
import tseslint from "typescript-eslint";

export default defineConfig(...eslintPluginAstro.configs["flat/recommended"], {
  files: ["src/**/*.ts"],
  // Keeps the virtual .ts files eslint-plugin-astro extracts from <script> out.
  ignores: ["**/*.astro/**"],
  extends: [tseslint.configs.recommended],
});
