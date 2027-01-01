import { defineConfig, devices } from "@playwright/test";

const databaseUrl = `file:/tmp/shipcrew-e2e-${process.pid}.db`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: "line",
  use: {
    baseURL: "http://localhost:3011",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "chromium", testMatch: /workflow\.spec\.ts/, use: { ...devices["Desktop Chrome"] } },
    { name: "mobile-chromium", testMatch: /responsive\.spec\.ts/, use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: "pnpm db:push && pnpm db:seed && pnpm exec next dev --port 3011",
    url: "http://localhost:3011",
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      DATABASE_URL: databaseUrl,
      SHIPCREW_DEMO_MODE: "true",
    },
  },
});
