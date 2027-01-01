import { defineConfig, devices } from "@playwright/test";

const databaseUrl = `file:/tmp/shipcrew-e2e-${process.pid}.db`;
const reuseDevelopmentServer = process.env.PLAYWRIGHT_REUSE_SERVER === "true";
const externalBaseURL = process.env.PLAYWRIGHT_BASE_URL;
const baseURL = externalBaseURL ?? (reuseDevelopmentServer ? "http://localhost:3001" : "http://localhost:3011");

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: "line",
  use: {
    baseURL,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "chromium", testMatch: /workflow\.spec\.ts/, use: { ...devices["Desktop Chrome"] } },
    { name: "mobile-chromium", testMatch: /responsive\.spec\.ts/, use: { ...devices["Pixel 7"] } },
  ],
  webServer: externalBaseURL ? undefined : {
    command: "pnpm db:push && pnpm db:seed && pnpm exec next dev --port 3011",
    url: baseURL,
    reuseExistingServer: reuseDevelopmentServer,
    timeout: 120_000,
    env: {
      DATABASE_URL: databaseUrl,
      SHIPCREW_DEMO_MODE: "true",
    },
  },
});
