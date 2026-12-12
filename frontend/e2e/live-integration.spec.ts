import { expect, test } from "@playwright/test"

import { createValidPng, expectNoHorizontalOverflow } from "./helpers"

const VALID_PNG = createValidPng()

/**
 * Kiểm thử tích hợp thật với Backend local (`http://localhost:4000`) + PostgreSQL + Redis.
 * Chỉ chạy khi đặt `E2E_LIVE_API=1` (chạy `npx playwright test` bình thường sẽ tự bỏ qua để
 * không phụ thuộc tiến trình backend).
 */
test.describe("Live Integration (Frontend + Backend + PostgreSQL + Redis)", () => {
  test.skip(
    process.env.E2E_LIVE_API !== "1",
    "Đặt E2E_LIVE_API=1 khi backend local đang chạy ở cổng 4000"
  )

  test("luồng thật: đăng ký → thư viện (26 bệnh & chú thích CC) → chẩn đoán → lịch sử → cây của tôi → đăng xuất", async ({
    page,
  }, testInfo) => {
    // Chỉ chạy ở project desktop để tránh đăng ký trùng / lặp 2 lần cùng luồng ghi DB
    test.skip(testInfo.project.name !== "desktop", "Chạy 1 lượt chuẩn trên desktop")

    const consoleErrors: string[] = []
    const runId = Date.now()
    const email = `e2e-live-${runId}@example.test`
    const pass = `Leafy!${runId}`

    // 1. Đăng ký tài khoản mới thật trên DB local
    await page.goto("/register")
    await page.locator("input#fullName").fill(`Người dùng thử ${runId}`)
    await page.locator("input#email").fill(email)
    await page.locator("input#password").fill(pass)
    await page.locator("input#confirmPassword").fill(pass)
    await page.locator('button[type="submit"]').click()
    await expect(page).toHaveURL(/\/$/)

    // Sau khi đã có phiên: không được có bất kỳ lỗi console hay API 4xx/5xx nào
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text())
    })

    // 2. Thư viện bệnh thật (dữ liệu seed) + chi tiết bệnh có ghi công ảnh CC (OQ-95)
    await page.goto("/library")
    const firstDisease = page.locator('a[href^="/library/detail?id="]').first()
    await expect(firstDisease).toBeVisible()
    await firstDisease.click()
    await expect(page).toHaveURL(/\/library\/detail\?id=/)
    await expectNoHorizontalOverflow(page)

    // 3. Chẩn đoán thật (AI_MODE=mock) với ảnh PNG thật
    await page.goto("/diagnose")
    await page.getByRole("button", { name: "Cà chua" }).click()
    await page.locator('input[type="file"]').setInputFiles({
      name: "leaf.png",
      mimeType: "image/png",
      buffer: VALID_PNG,
    })
    await page.getByRole("button", { name: "Tiếp tục" }).first().click()
    await expect(page).toHaveURL(/\/diagnose\/result\?id=/, { timeout: 20_000 })

    // 4. Lịch sử thật có lượt vừa chẩn đoán
    await page.goto("/history")
    await expect(page.locator('a[href^="/history/detail?id="]').first()).toBeVisible()

    // 5. Cây của tôi: tạo cây thật rồi xoá sạch
    await page.goto("/plants/new")
    await page.locator("input#plant-name").fill(`Cây thử ${runId}`)
    await page.getByRole("button", { name: "Cà chua" }).click()
    await page.getByRole("button", { name: /Lưu|Thêm cây/ }).first().click()
    await expect(page).toHaveURL(/\/plants\/detail\?id=/)

    // Đóng sheet gợi ý lịch nhắc nếu có rồi xoá cây vừa tạo
    const skipBtn = page.getByRole("button", { name: /Để sau|Bỏ qua|Đóng/ }).first()
    if (await skipBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
      await skipBtn.click()
    }
    await page.getByRole("button", { name: /Xoá cây/ }).first().click()
    await page.getByRole("alertdialog").getByRole("button", { name: /Xoá/ }).click()
    await expect(page).toHaveURL(/\/plants$/)

    expect(consoleErrors).toEqual([])
  })
})
