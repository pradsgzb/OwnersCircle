import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3107";
export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  workers: 1,
  timeout: 90_000,
  expect: { timeout: 30_000 },
  use: { baseURL, actionTimeout: 20000, launchOptions: { executablePath: process.env.CHROMIUM_PATH } },
  webServer: {
    command: "npm run db:seed && npm run dev -- --port 3107",
    url: baseURL,
    timeout: 180_000,
    reuseExistingServer: false,
    env: { DATABASE_URL: "", APP_ORIGIN: baseURL, LOCAL_DB_DIR: ".local/e2e" },
  },
});
