import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const src = (file: string) => resolve(import.meta.dirname, "../../src", file);

// The demo imports the package by name, served from the source so edits show up live.
export default defineConfig({
  base: "./",
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^muscle-body-map\/react$/, replacement: src("react.tsx") },
      { find: /^muscle-body-map$/, replacement: src("index.ts") },
    ],
  },
});
