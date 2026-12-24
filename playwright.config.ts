import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

export default defineConfig({
  testDir: "./e2e",
  // The journeys share one demo database, so they run in order.
  workers: 1,
  reporter: "list",
  use: {
    ...devices["Pixel 7"],
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined },
  },
  webServer: {
    command: `npm run db:reset && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    env: { DATABASE_FILE: "data/e2e.db", ANTHROPIC_API_KEY: "" },
  },
});
