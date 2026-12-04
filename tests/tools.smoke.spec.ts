import { test, expect } from "@playwright/test";
import { tools } from "../lib/tools-data";
import { toolVariants } from "../lib/tool-variants";

// Every tool page and keyword landing page: loads with HTTP 200, renders the
// tool (not "coming soon", not the crash panel) and logs no errors.
const slugs = [...new Set([...tools.map((t) => t.slug), ...toolVariants.map((v) => v.slug)])];

// Noise that isn't a tool bug: analytics/ads blocked or offline, favicons,
// dev-only messages, and our own analytics beacon in environments without a DB.
const IGNORE = [
  /googletagmanager|google-analytics|gtag|doubleclick|clarity\.ms|facebook\.net/i,
  /favicon/i,
  /net::ERR_(BLOCKED_BY_CLIENT|INTERNET_DISCONNECTED|NAME_NOT_RESOLVED|CONNECTION_REFUSED|ABORTED)/i,
  /Download the React DevTools/i,
  /\[Fast Refresh\]|\[HMR\]/i,
  /\/api\/track/i,
  // Reported with its URL by the response listener below instead.
  /^Failed to load resource/i,
  // Report-only CSP notices from third-party (Google) frames don't block anything.
  /violates the following report-only Content Security Policy/i,
];
const ignored = (text: string) => IGNORE.some((re) => re.test(text));

for (const slug of slugs) {
  test(`tool page: ${slug}`, async ({ page, baseURL }) => {
    const origin = new URL(baseURL ?? "http://localhost:3000").origin;
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
    page.on("response", (res) => {
      const url = res.url();
      if (res.status() >= 400 && url.startsWith(origin) && !ignored(url)) {
        errors.push(`http ${res.status()}: ${url}`);
      }
    });
    page.on("console", (msg) => {
      if (msg.type() !== "error") return;
      const loc = msg.location()?.url ?? "";
      const text = `${msg.text()} ${loc}`;
      if (!ignored(text)) errors.push(`console: ${msg.text()}`);
    });

    const response = await page.goto(`/tools/${slug}`, { waitUntil: "domcontentloaded" });
    expect(response?.status(), "HTTP status").toBe(200);

    await expect(page.getByTestId("tool-coming-soon")).toHaveCount(0);
    const runner = page.getByTestId("tool-runner");
    await expect(runner).toBeVisible();
    // The tool component is lazy-loaded; wait until it renders something interactive.
    // (File inputs are usually hidden behind a drop zone, so only count visible controls.)
    await expect(
      runner.locator("input, textarea, select, button, canvas, label, [role=button], [role=radio]").filter({ visible: true }).first(),
    ).toBeVisible();
    await expect(page.getByTestId("tool-crashed")).toHaveCount(0);

    // Let late effects run (dynamic imports, workers) before judging the console.
    await page.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => {});
    expect(errors, "console/page errors").toEqual([]);
  });
}
