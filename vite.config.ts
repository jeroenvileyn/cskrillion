import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

// One site, several pages: the hub at the root and one folder per game.
export default defineConfig({
  root: here("apps"),
  // Path the site is served from, e.g. "/games/" for https://example.com/games/. Set by the Pages workflow.
  base: process.env.VITE_BASE ?? "/",
  envDir: here("."),
  publicDir: false,
  plugins: [react()],
  resolve: {
    alias: { "@core": here("core"), "@shared": here("shared") }
  },
  server: { port: 5173 },
  build: {
    outDir: here("dist"),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        hub: here("apps/index.html"),
        "edge-case": here("apps/edge-case/index.html"),
        "spot-the-bug": here("apps/spot-the-bug/index.html"),
        "merge-conflict": here("apps/merge-conflict/index.html"),
        bitmap: here("apps/bitmap/index.html"),
        "race-condition": here("apps/race-condition/index.html"),
        "sudo-ku": here("apps/sudo-ku/index.html"),
        firewall: here("apps/firewall/index.html")
      }
    }
  },
  test: {
    root: here("."),
    include: ["tests/**/*.test.ts"]
  }
});
