import { defineConfig, devices } from "@playwright/test";

// Smoke test for every tool page. Run against a running server:
//   npm run dev            (or npm run build && npm start)
//   npm run test:tools     (BASE_URL=https://www.prepptools.com npm run test:tools for production)
export default defineConfig({
  testDir: "tests",
  timeout: 90_000,
  expect: { timeout: 30_000 },
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  retries: 1,
  reporter: [["list"], ["html", { open: "never", outputFolder: "playwright-report" }]],
  use: {
    baseURL: process.env.BASE_URL ?? "http://localhost:3000",
    trace: "retain-on-failure",
  },
  // Uses the installed Google Chrome by default (no browser download needed).
  // Set PW_CHANNEL=chromium after `npx playwright install chromium` to use the bundled build instead.
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"], channel: process.env.PW_CHANNEL ?? "chrome" } }],
});
