import { expect, test } from "@playwright/test"

/**
 * Kiểm công cụ chạy được (W0, docs/web_test_plan.md). Test case thật của từng feature đặt ở
 * `e2e/<feature>/`, tên test bắt đầu bằng mã `TC-xxx` để khớp `test_case_<feature>.md`.
 */
test("trang đăng nhập hiện ô email và mật khẩu", async ({ page }) => {
  await page.goto("/login")
  await expect(page.locator('input[type="email"]')).toBeVisible()
  await expect(page.locator('input[type="password"]')).toBeVisible()
})

test("chưa đăng nhập mở trang chủ thì về màn đăng nhập", async ({ page }) => {
  await page.goto("/")
  await expect(page).toHaveURL(/\/login/)
})
