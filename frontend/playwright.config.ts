import { defineConfig, devices } from "@playwright/test";

// Needs Postgres (docker compose up -d in backend/) and a production build of this app.
export default defineConfig({
  testDir: "./e2e",
  reporter: "list",
  use: { baseURL: "http://localhost:3000", trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: devices["Desktop Chrome"] }],
  webServer: [
    {
      command: "npm start",
      cwd: "../backend",
      url: "http://localhost:4000/healthz",
      reuseExistingServer: true,
    },
    { command: "npm start", url: "http://localhost:3000", reuseExistingServer: true },
  ],
});
