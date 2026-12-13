import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // Path the game is served from, e.g. "/cskrillion/" for https://example.com/cskrillion/. Set by the Pages workflow.
  base: process.env.VITE_BASE ?? "/",
  plugins: [react()],
  server: { port: 5173 },
  test: {
    include: ["tests/**/*.test.ts"]
  }
});
