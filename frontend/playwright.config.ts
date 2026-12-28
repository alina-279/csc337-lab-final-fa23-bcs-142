import { defineConfig, devices } from "@playwright/test";

// Set E2E_BASE_URL to test a deployed site instead of the local one.
const liveUrl = process.env.E2E_BASE_URL;

// Needs Postgres (docker compose up -d in backend/) and a production build of this app.
export default defineConfig({
  testDir: "./e2e",
  reporter: "list",
  use: { baseURL: liveUrl ?? "http://localhost:3000", trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: devices["Desktop Chrome"] }],
  webServer: liveUrl ? undefined : [
    {
      command: "npm start",
      cwd: "../backend",
      url: "http://localhost:4000/healthz",
      reuseExistingServer: true,
    },
    { command: "npm start", url: "http://localhost:3000", reuseExistingServer: true },
  ],
});
