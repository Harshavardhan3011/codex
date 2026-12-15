import { defineConfig } from "@playwright/test";

const baseURL = process.env.CODEXA_TEST_URL || "http://127.0.0.1:3197";

export default defineConfig({
  testDir: "./tests",
  use: {
    baseURL,
    browserName: "chromium",
    channel: process.env.PLAYWRIGHT_BROWSER_CHANNEL || undefined,
  },
  webServer: {
    command: process.env.CODEXA_TEST_PRODUCTION
      ? "npm run start -- --hostname 127.0.0.1 --port 3197"
      : "npm run dev -- --hostname 127.0.0.1 --port 3197",
    url: baseURL,
    env: { NODE_OPTIONS: "", CODEXA_APPLICATION_MODE: "preview" },
    timeout: 120_000,
  },
  workers: 2,
});
