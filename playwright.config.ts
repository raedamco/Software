import { defineConfig } from "@playwright/test";
const local = "http://127.0.0.1:4186";
export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  use: {
    baseURL: local,
    channel: process.env.BROWSER_CHANNEL ?? "chromium",
    reducedMotion: "reduce",
    viewport: { width: 1440, height: 900 },
  },
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 4186 --strictPort",
    url: local,
  },
});
