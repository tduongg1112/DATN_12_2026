import { defineConfig } from "@playwright/test"

/**
 * Test giao diện end-to-end (TD-10, Dương chốt Playwright Test ngày 04/12). Kế hoạch và các điểm
 * cần chú ý: docs/web_test_plan.md.
 * - Chạy trên Google Chrome đã cài sẵn (`channel: "chrome"`), không tải trình duyệt riêng. Muốn
 *   dùng Chromium của Playwright thì đặt `E2E_CHANNEL=chromium` sau khi `npx playwright install chromium`.
 * - Dùng lại dev server đang chạy ở cổng 3000 (backend 4000, AI service 8000 do người chạy tự bật);
 *   chưa có thì Playwright tự chạy `npm run dev`.
 * - Hai khổ của testing-rules mục 3: `desktop` 1440 và `mobile` 390.
 * - Chạy tuần tự (1 worker): các test dùng chung CSDL dev và refresh token xoay vòng mỗi lần làm mới.
 */
const BASE_URL = process.env.E2E_BASE_URL ?? "http://localhost:3000"
const CHANNEL = process.env.E2E_CHANNEL ?? "chrome"

export default defineConfig({
  testDir: "./e2e",
  outputDir: "./test-results",
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: [
    ["list"],
    ["html", { open: "never", outputFolder: "playwright-report" }],
  ],
  timeout: 60_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL: BASE_URL,
    channel: CHANNEL === "chromium" ? undefined : CHANNEL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "desktop",
      use: { viewport: { width: 1440, height: 900 } },
    },
    {
      name: "mobile",
      use: {
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
  webServer: {
    command: "npm run dev",
    url: BASE_URL,
    reuseExistingServer: true,
    timeout: 120_000,
  },
})
