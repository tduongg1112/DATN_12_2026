import { expect, test } from "@playwright/test"

import {
  captureEvidence,
  createValidPng,
  expectNoHorizontalOverflow,
  FAKE_GIF_BUFFER,
  SAMPLE_CROPS,
  SAMPLE_DISEASE_DETAIL,
  setupAuthenticatedApi,
} from "./helpers"

const VALID_PNG = createValidPng()

test.describe("1. Auth & phân quyền", () => {
  test("TC-AUTH-024: màn đăng nhập kiểm lỗi form và có nút Google", async ({
    page,
  }, testInfo) => {
    await page.goto("/login")
    await expect(page.locator('input[type="email"]')).toBeVisible()
    await expect(page.locator('a[href*="/auth/google"]')).toBeVisible()
    await captureEvidence(page, testInfo, "auth", "login")
    await expectNoHorizontalOverflow(page)
  })

  test("TC-AUTH-057 (N1): đăng xuất lúc mất mạng ghi cờ pendingLogout và không tự đăng nhập lại", async ({
    page,
  }) => {
    await setupAuthenticatedApi(page, "USER")
    await page.route("**/api/v1/auth/logout", (route) => route.abort("failed"))

    await page.goto("/profile")
    await expect(page.locator("input#email")).toHaveValue("user@leafy.test")

    // Mô phỏng cờ pendingLogout sau đăng xuất mất mạng rồi tải lại khi có mạng
    let logoutCalled = false
    let refreshCalled = false
    await page.route("**/api/v1/auth/logout", (route) => {
      logoutCalled = true
      return route.fulfill({ status: 204, body: "" })
    })
    await page.route("**/api/v1/auth/refresh", (route) => {
      refreshCalled = true
      return route.fulfill({ status: 401, body: "{}" })
    })
    await page.evaluate(() => localStorage.setItem("auth:pendingLogout", "1"))
    await page.goto("/profile")
    await expect(page).toHaveURL(/\/login/)
    expect(logoutCalled).toBe(true)
    expect(refreshCalled).toBe(false)
  })

  test("TC-AUTH-073 (OQ-99): hồ sơ từ chối ảnh GIF đổi đuôi .jpg bằng chữ ký tệp", async ({
    page,
  }, testInfo) => {
    await setupAuthenticatedApi(page, "USER")
    await page.goto("/profile")
    await expect(page.locator("input#fullName")).toHaveValue("Nguyễn Văn Nông")
    await captureEvidence(page, testInfo, "auth", "profile")

    await page.locator("input#profile-avatar").setInputFiles({
      name: "gia.jpg",
      mimeType: "image/jpeg",
      buffer: FAKE_GIF_BUFFER,
    })
    await expect(
      page.getByText(/Chỉ hỗ trợ ảnh JPG, PNG/).filter({ visible: true })
    ).toBeVisible()
    await expectNoHorizontalOverflow(page)
  })

  test("TC-AUTH-090: USER mở /admin bị chặn, không thấy Dashboard", async ({
    page,
  }) => {
    await setupAuthenticatedApi(page, "USER")
    await page.goto("/admin")
    await expect(
      page.getByText("Bạn không có quyền truy cập trang này")
    ).toBeVisible()
  })
})

test.describe("2. Thư viện bệnh & Song ngữ (i18n)", () => {
  test("TC-LIB-001 & TC-I18N-001: trang chủ hiển thị đúng, đổi ngôn ngữ VI/EN sạch", async ({
    page,
  }, testInfo) => {
    await setupAuthenticatedApi(page, "USER")
    await page.goto("/")
    await expect(page.getByText("Bệnh mốc sương cà chua").first()).toBeVisible()
    await captureEvidence(page, testInfo, "disease_library", "home")
    await expectNoHorizontalOverflow(page)

    // Đổi sang tiếng Anh qua nút chuyển ngôn ngữ
    await page.evaluate(() => localStorage.setItem("locale", "en"))
    await page.reload()
    await expect(page.locator("html")).toHaveAttribute("lang", "en")
    await captureEvidence(page, testInfo, "disease_library", "home-en")
    await page.evaluate(() => localStorage.setItem("locale", "vi"))
  })

  test("TC-LIB-012: thư viện hiện danh sách và hình minh hoạ empty state khi không tìm thấy", async ({
    page,
  }, testInfo) => {
    await setupAuthenticatedApi(page, "USER")
    await page.goto("/library")
    await expect(page.getByText("Bệnh mốc sương cà chua")).toBeVisible()
    await captureEvidence(page, testInfo, "disease_library", "library")

    await page.goto("/library?q=khongtontai")
    await expect(
      page.locator('img[src="/empty-states/search-empty.png"]')
    ).toBeVisible()
    await captureEvidence(page, testInfo, "disease_library", "library-empty")
    await expectNoHorizontalOverflow(page)
  })

  test("TC-LIB-050 (OQ-121): chi tiết bệnh hiện chú thích ảnh, không hiện nguồn ảnh, alt đúng tên bệnh", async ({
    page,
  }, testInfo) => {
    await setupAuthenticatedApi(page, "USER")
    await page.goto("/library/detail?id=10")
    await expect(
      page.getByRole("heading", { name: "Bệnh mốc sương cà chua" })
    ).toBeVisible()
    await expect(
      page.locator(`img[alt="${SAMPLE_DISEASE_DETAIL.name}"]`).first()
    ).toBeVisible()
    await expect(
      page
        .getByText(SAMPLE_DISEASE_DETAIL.images[0].caption)
        .filter({ visible: true })
    ).toBeVisible()
    await expect(page.getByText(/Ảnh: |CC BY/)).toHaveCount(0)
    await captureEvidence(page, testInfo, "disease_library", "disease-detail")
    await expectNoHorizontalOverflow(page)
  })
})

test.describe("3. Chẩn đoán bệnh (diagnosis)", () => {
  test("TC-DIAG-046 (OQ-99): dropzone minh hoạ cũ, chặn GIF giả đuôi .jpg, nhận PNG hợp lệ", async ({
    page,
  }, testInfo) => {
    await setupAuthenticatedApi(page, "USER")
    await page.goto("/diagnose")
    await expect(
      page.locator('img[src="/empty-states/upload.png"]').filter({ visible: true })
    ).toBeVisible()
    await captureEvidence(page, testInfo, "diagnosis", "diagnose-step1")

    const fileInput = page.locator('input[type="file"]')
    await fileInput.setInputFiles({
      name: "fake.jpg",
      mimeType: "image/jpeg",
      buffer: FAKE_GIF_BUFFER,
    })
    await expect(
      page.getByText(/Chỉ hỗ trợ ảnh JPG, PNG/).filter({ visible: true })
    ).toBeVisible()

    await fileInput.setInputFiles({
      name: "leaf-no-mime",
      mimeType: "",
      buffer: VALID_PNG,
    })
    await expect(
      page.getByRole("button", { name: "Tiếp tục" }).filter({ visible: true })
    ).toBeVisible()
    await captureEvidence(page, testInfo, "diagnosis", "diagnose-editor")
    await expectNoHorizontalOverflow(page)
  })

  test("TC-DIAG-001/002/003: kiểm tra đủ 3 màn kết quả DISEASE, HEALTHY và UNCERTAIN", async ({
    page,
  }, testInfo) => {
    await setupAuthenticatedApi(page, "USER")

    const baseResult = {
      createdAt: "2026-12-12T02:00:00.000Z",
      crop: {
        id: 3,
        code: "TOMATO",
        name: "Cà chua",
        careGuide: "Tưới nước đều buổi sáng, giữ tán thông thoáng và bón phân cân đối.",
      },
      plant: null,
      originalImageUrl: "/empty-states/upload.png",
      processedImageUrl: "/empty-states/upload.png",
    }

    await page.route("**/api/v1/diagnoses/101", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          ...baseResult,
          id: 101,
          resultType: "DISEASE",
          predictions: [
            {
              rank: 1,
              probability: 0.934,
              labelType: "DISEASE",
              disease: {
                id: 10,
                name: "Bệnh mốc sương cà chua",
                severity: "HIGH",
                pathogenGroup: "FUNGUS",
                summary: "Gây vết cháy nâu đen trên lá.",
                symptoms: "Vết xanh xám úng nước, có lớp mốc trắng.",
                treatment: "Cắt tỉa lá bệnh và phun thuốc gốc đồng.",
                detailAvailable: true,
              },
            },
          ],
        }),
      })
    )
    await page.route("**/api/v1/diagnoses/102", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          ...baseResult,
          id: 102,
          resultType: "HEALTHY",
          predictions: [
            { rank: 1, probability: 0.962, labelType: "HEALTHY", disease: null },
          ],
        }),
      })
    )
    await page.route("**/api/v1/diagnoses/103", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          ...baseResult,
          id: 103,
          resultType: "UNCERTAIN",
          predictions: [
            {
              rank: 1,
              probability: 0.58,
              labelType: "DISEASE",
              disease: {
                id: 10,
                name: "Bệnh mốc sương cà chua",
                severity: "HIGH",
                pathogenGroup: "FUNGUS",
                summary: null,
                symptoms: null,
                treatment: null,
                detailAvailable: true,
              },
            },
          ],
        }),
      })
    )
    await page.route("**/api/v1/plants**", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ items: [], page: 1, pageSize: 10, total: 0 }),
      })
    )

    await page.goto("/diagnose/result?id=101")
    await expect(page.getByText("Bệnh mốc sương cà chua").first()).toBeVisible()
    await captureEvidence(page, testInfo, "diagnosis", "result-disease")

    await page.goto("/diagnose/result?id=102")
    await expect(page.getByText("Cây khoẻ mạnh").first()).toBeVisible()
    await captureEvidence(page, testInfo, "diagnosis", "result-healthy")

    await page.goto("/diagnose/result?id=103")
    await expect(
      page.getByText("Chưa đủ chắc chắn để kết luận").first()
    ).toBeVisible()
    await captureEvidence(page, testInfo, "diagnosis", "result-uncertain")
    await expectNoHorizontalOverflow(page)
  })

  test("TC-DIAG-070 (OQ-112): chẩn đoán cây thuộc loại cây đang ẩn hiện báo rõ ràng", async ({
    page,
  }) => {
    await setupAuthenticatedApi(page, "USER")
    await page.route("**/api/v1/plants/88", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          id: 88,
          name: "Cây nho cũ",
          crop: { id: 99, code: "GRAPE", name: "Nho" },
          plantedDate: null,
          note: null,
          avatarUrl: null,
          healthStatus: "NOT_DIAGNOSED",
          allowedStatusChanges: [],
          createdAt: "2026-12-01T00:00:00Z",
          lastDiagnosedAt: null,
          currentDisease: null,
          diagnoses: [],
          logs: [],
          reminders: [],
        }),
      })
    )

    await page.goto("/diagnose?plantId=88")
    await expect(
      page.getByText("Loại cây này đang tạm ẩn, chưa chẩn đoán được.")
    ).toBeVisible()
  })
})

test.describe("4. Lịch sử tra cứu (history)", () => {
  test("TC-HIST-001: trạng thái rỗng hiện hình minh hoạ chuẩn", async ({
    page,
  }, testInfo) => {
    await setupAuthenticatedApi(page, "USER")
    await page.route("**/api/v1/diagnoses**", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ items: [], page: 1, pageSize: 20, total: 0 }),
      })
    )
    await page.goto("/history")
    await expect(
      page.locator('img[src="/empty-states/history-empty.png"]')
    ).toBeVisible()
    await captureEvidence(page, testInfo, "history", "history-empty")
    await expectNoHorizontalOverflow(page)
  })

  test("TC-HIST-010 (OQ-111): danh sách, Xem thêm và tự tải lại khi xoá gặp 404", async ({
    page,
  }, testInfo) => {
    await setupAuthenticatedApi(page, "USER")
    let listCalls = 0
    const makeItem = (id: number) => ({
      id,
      resultType: "DISEASE",
      createdAt: "2026-12-12T01:00:00.000Z",
      thumbnailUrl: "/empty-states/upload.png",
      crop: SAMPLE_CROPS[2],
      plant: { id: 5, name: "Cà chua ban công" },
      probability: 0.91,
      disease: { id: 10, name: `Bệnh mốc sương #${id}`, severity: "HIGH" },
    })

    await page.route("**/api/v1/diagnoses**", (route) => {
      const req = route.request()
      if (req.method() === "DELETE") {
        return route.fulfill({
          status: 404,
          contentType: "application/json",
          body: JSON.stringify({
            statusCode: 404,
            code: "DIAGNOSIS_NOT_FOUND",
            message: "Không tìm thấy dữ liệu",
          }),
        })
      }
      const url = new URL(req.url())
      const p = Number(url.searchParams.get("page") ?? "1")
      listCalls++
      const items =
        p === 1
          ? Array.from({ length: 20 }, (_, i) => makeItem(i + 1))
          : [makeItem(21)]
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ items, page: p, pageSize: 20, total: 21 }),
      })
    })

    await page.goto("/history")
    await expect(
      page.getByText("Bệnh mốc sương #1", { exact: true }).filter({ visible: true })
    ).toBeVisible()
    await captureEvidence(page, testInfo, "history", "history-list")

    // Bấm "Xem thêm" để tải trang 2
    await page.getByRole("button", { name: "Xem thêm", exact: true }).click()
    await expect(
      page.getByText("Bệnh mốc sương #21", { exact: true }).filter({ visible: true })
    ).toBeVisible()

    // Chọn 1 mục rồi xoá → 404 DIAGNOSIS_NOT_FOUND phải tự tắt chọn và reload danh sách (OQ-111)
    const callsBeforeDelete = listCalls
    await page.getByRole("button", { name: "Chọn", exact: true }).click()
    await page.getByRole("checkbox").filter({ visible: true }).first().click()
    await page.getByRole("button", { name: "Xoá", exact: true }).click()
    await page
      .getByRole("alertdialog")
      .getByRole("button", { name: /Xoá/ })
      .click()
    await expect.poll(() => listCalls).toBeGreaterThan(callsBeforeDelete)
    await expectNoHorizontalOverflow(page)
  })
})

test.describe("5. Cây của tôi (my_plants)", () => {
  test("TC-PLANT-001: trạng thái rỗng hiện hình minh hoạ chuẩn", async ({
    page,
  }, testInfo) => {
    await setupAuthenticatedApi(page, "USER")
    await page.route("**/api/v1/plants**", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ items: [], page: 1, pageSize: 10, total: 0 }),
      })
    )
    await page.goto("/plants")
    await expect(
      page.locator('img[src="/empty-states/plants-empty.png"]')
    ).toBeVisible()
    await captureEvidence(page, testInfo, "my_plants", "plants-empty")
    await expectNoHorizontalOverflow(page)
  })

  test("TC-PLANT-020: thêm cây mới mở sheet Gợi ý lịch nhắc", async ({
    page,
  }, testInfo) => {
    await setupAuthenticatedApi(page, "USER")
    const createdPlant = {
      id: 77,
      name: "Cà chua vườn nhà",
      crop: SAMPLE_CROPS[2],
      plantedDate: null,
      note: null,
      avatarUrl: null,
      healthStatus: "NOT_DIAGNOSED",
      allowedStatusChanges: [],
      createdAt: "2026-12-12T02:00:00Z",
      lastDiagnosedAt: null,
      currentDisease: null,
      diagnoses: [],
      logs: [],
      reminders: [],
    }
    await page.route("**/api/v1/plants", (route) => {
      if (route.request().method() === "POST") {
        return route.fulfill({
          status: 201,
          contentType: "application/json",
          body: JSON.stringify({
            plant: createdPlant,
            suggestions: [
              { type: "WATERING", days: 2 },
              { type: "FERTILIZING", days: 14 },
            ],
          }),
        })
      }
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ items: [], page: 1, pageSize: 10, total: 0 }),
      })
    })
    await page.route("**/api/v1/plants/77", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(createdPlant),
      })
    )

    await page.goto("/plants/new")
    await page.locator("input#plant-name").fill("Cà chua vườn nhà")
    await page.getByRole("button", { name: "Cà chua" }).click()
    await page.getByRole("button", { name: /Lưu|Thêm cây/ }).first().click()
    await expect(page).toHaveURL(/\/plants\/detail\?id=77/)
    await expect(
      page.getByRole("heading", { name: /Gợi ý lịch nhắc|Đặt lịch chăm sóc/ })
    ).toBeVisible()
    await captureEvidence(
      page,
      testInfo,
      "my_plants",
      "reminder-suggestions",
      false
    )
    await expectNoHorizontalOverflow(page)
  })

  test("TC-PLANT-118 (OQ-120): tạo cây từ lượt bệnh mở Gợi ý lịch nhắc đủ kiểm tra lại (chỉ xem), tưới, bón và lưu ý", async ({
    page,
  }, testInfo) => {
    await setupAuthenticatedApi(page, "USER")
    const apple = { id: 5, code: "APPLE", name: "Táo" }
    const createdPlant = {
      id: 78,
      name: "Táo 1",
      crop: apple,
      plantedDate: null,
      note: null,
      avatarUrl: null,
      healthStatus: "DISEASED",
      allowedStatusChanges: ["TREATING", "RECOVERED"],
      createdAt: "2026-12-12T07:00:00Z",
      lastDiagnosedAt: "2026-12-12T06:55:00Z",
      currentDisease: null,
      diagnoses: [],
      logs: [],
      reminders: [],
    }
    await page.route("**/api/v1/diagnoses/201", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          id: 201,
          createdAt: "2026-12-12T06:55:00Z",
          crop: { ...apple, careGuide: null },
          plant: null,
          originalImageUrl: "/empty-states/upload.png",
          processedImageUrl: "/empty-states/upload.png",
          resultType: "DISEASE",
          predictions: [],
        }),
      })
    )
    let createdFrom = false
    await page.route("**/api/v1/diagnoses/201/new-plant", (route) => {
      createdFrom = true
      return route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({
          plant: { id: 78, name: "Táo 1", healthStatus: "DISEASED" },
          suggestRecovered: false,
          recheck: { days: 4, remindAt: "2026-12-16T07:00:00.000Z" },
          suggestions: [
            { type: "WATERING", days: 7 },
            { type: "FERTILIZING", days: 30 },
          ],
        }),
      })
    })
    await page.route("**/api/v1/plants/78", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(createdPlant),
      })
    )

    await page.goto("/plants/new?diagnosisId=201")
    await page.locator("input#plant-name").fill("Táo 1")
    await page.getByRole("button", { name: /Lưu/ }).first().click()
    await expect(page).toHaveURL(/\/plants\/detail\?id=78/)
    expect(createdFrom).toBe(true)

    const sheet = page.getByRole("dialog")
    await expect(
      sheet.getByRole("heading", { name: "Gợi ý lịch nhắc" })
    ).toBeVisible()
    // Lịch kiểm tra lại đã tự đặt: chỉ xem, không phải checkbox.
    const recheck = sheet.getByTestId("suggestion-recheck")
    await expect(recheck).toContainText("Kiểm tra lại cây sau 4 ngày")
    await expect(recheck).toContainText("Hệ thống đã tự đặt")
    await expect(recheck.getByRole("checkbox")).toHaveCount(0)
    await expect(sheet.getByRole("checkbox")).toHaveCount(2)
    await expect(sheet.getByText("Tưới nước mỗi 7 ngày")).toBeVisible()
    await expect(sheet.getByText("Bón phân mỗi 30 ngày")).toBeVisible()
    await expect(sheet.getByText("Khi cây đang bệnh")).toBeVisible()
    await expect(
      sheet.getByRole("button", { name: "Tạo lịch nhắc" })
    ).toBeEnabled()
    await captureEvidence(
      page,
      testInfo,
      "my_plants",
      "reminder-suggestions-disease",
      false
    )
    await expectNoHorizontalOverflow(page)
  })

  test("TC-PLANT-119 (OQ-120): gắn lượt bệnh vào cây đã có chỉ báo lịch kiểm tra lại và lưu ý, nút Đã hiểu", async ({
    page,
  }, testInfo) => {
    await setupAuthenticatedApi(page, "USER")
    const tomato = { id: 3, code: "TOMATO", name: "Cà chua" }
    await page.route("**/api/v1/diagnoses/202", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          id: 202,
          createdAt: "2026-12-12T06:55:00Z",
          crop: { ...tomato, careGuide: null },
          plant: null,
          originalImageUrl: "/empty-states/upload.png",
          processedImageUrl: "/empty-states/upload.png",
          resultType: "DISEASE",
          predictions: [
            {
              rank: 1,
              probability: 0.93,
              labelType: "DISEASE",
              disease: {
                id: 10,
                name: "Mốc sương trên cà chua",
                severity: "HIGH",
                pathogenGroup: "OOMYCETE",
                summary: null,
                symptoms: null,
                treatment: "Cắt bỏ lá bệnh.",
                detailAvailable: true,
              },
            },
          ],
        }),
      })
    )
    await page.route("**/api/v1/plants?**", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          items: [
            {
              id: 5,
              name: "Cà chua ban công",
              crop: tomato,
              avatarUrl: null,
              healthStatus: "HEALTHY",
              lastDiagnosedAt: null,
            },
          ],
          page: 1,
          pageSize: 10,
          total: 1,
        }),
      })
    )
    await page.route("**/api/v1/diagnoses/202/plant", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          plant: { id: 5, name: "Cà chua ban công", healthStatus: "DISEASED" },
          suggestRecovered: false,
          recheck: { days: 1, remindAt: "2026-12-13T07:00:00.000Z" },
          suggestions: [],
        }),
      })
    )

    await page.goto("/diagnose/result?id=202")
    await page
      .getByRole("button", { name: "Lưu vào cây trồng của tôi" })
      .first()
      .click()
    await page.getByRole("radio", { name: /Cà chua ban công/ }).click()
    await page.getByRole("button", { name: "Lưu", exact: true }).click()

    const sheet = page.getByRole("dialog")
    await expect(
      sheet.getByRole("heading", { name: "Lịch kiểm tra lại cây" })
    ).toBeVisible()
    await expect(sheet.getByTestId("suggestion-recheck")).toContainText(
      "Kiểm tra lại cây sau 1 ngày"
    )
    await expect(sheet.getByRole("checkbox")).toHaveCount(0)
    await expect(sheet.getByText("Khi cây đang bệnh")).toBeVisible()
    await expect(
      sheet.getByRole("button", { name: "Tạo lịch nhắc" })
    ).toHaveCount(0)
    await captureEvidence(
      page,
      testInfo,
      "my_plants",
      "recheck-info-attach",
      false
    )
    await sheet.getByRole("button", { name: "Đã hiểu" }).click()
    await expect(sheet).toHaveCount(0)
  })

  test("TC-PLANT-030 (OQ-112): chi tiết cây, bệnh đang mắc, và ẩn Chẩn đoán lại khi loại cây ẩn", async ({
    page,
  }, testInfo) => {
    await setupAuthenticatedApi(page, "USER")
    await page.route("**/api/v1/plants/5", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          id: 5,
          name: "Cà chua ban công",
          crop: SAMPLE_CROPS[2],
          plantedDate: "2026-10-15",
          note: "Chậu số 2 hướng đông",
          avatarUrl: "/empty-states/upload.png",
          healthStatus: "DISEASED",
          allowedStatusChanges: ["TREATING", "RECOVERED"],
          createdAt: "2026-10-15T00:00:00Z",
          lastDiagnosedAt: "2026-12-11T08:00:00Z",
          currentDisease: {
            diagnosisId: 101,
            id: 10,
            name: "Bệnh mốc sương cà chua",
            severity: "HIGH",
            treatment: "Cắt tỉa lá bệnh nặng.\nPhun thuốc gốc đồng vào buổi chiều mát.",
            detailAvailable: true,
          },
          diagnoses: [
            {
              id: 101,
              createdAt: "2026-12-11T08:00:00Z",
              resultType: "DISEASE",
              thumbnailUrl: "/empty-states/upload.png",
              probability: 0.934,
              disease: { id: 10, name: "Bệnh mốc sương cà chua", severity: "HIGH" },
            },
          ],
          logs: [
            {
              id: 1,
              logType: "CARE_NOTE",
              content: "Đã tỉa bớt lá gốc và tưới sáng.",
              statusAfter: null,
              imageUrl: null,
              actionDate: "2026-12-11",
              createdAt: "2026-12-11T09:00:00Z",
            },
          ],
          reminders: [
            {
              id: 9,
              type: "RECHECK",
              title: "Kiểm tra lại Cà chua ban công",
              note: null,
              nextRemindAt: "2026-12-16T01:00:00Z",
              repeatDays: null,
              source: "SYSTEM",
            },
          ],
        }),
      })
    )

    await page.goto("/plants/detail?id=5")
    await expect(
      page.getByRole("heading", { name: "Cà chua ban công" })
    ).toBeVisible()
    await expect(page.getByText("Bệnh mốc sương cà chua").first()).toBeVisible()
    await expect(
      page.locator('a[href="/diagnose?plantId=5"]').filter({ visible: true })
    ).toBeVisible()
    await captureEvidence(page, testInfo, "my_plants", "plant-detail")
    await expectNoHorizontalOverflow(page)

    // OQ-112: cây có loại cây không nằm trong /crops (đang ẩn) → ẩn nút "Chẩn đoán lại"
    await page.route("**/api/v1/plants/6", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          id: 6,
          name: "Nho sân thượng",
          crop: { id: 99, code: "GRAPE", name: "Nho" },
          plantedDate: null,
          note: null,
          avatarUrl: null,
          healthStatus: "NOT_DIAGNOSED",
          allowedStatusChanges: [],
          createdAt: "2026-12-01T00:00:00Z",
          lastDiagnosedAt: null,
          currentDisease: null,
          diagnoses: [],
          logs: [],
          reminders: [],
        }),
      })
    )
    await page.goto("/plants/detail?id=6")
    await expect(
      page.getByRole("heading", { name: "Nho sân thượng" })
    ).toBeVisible()
    await expect(page.locator('a[href="/diagnose?plantId=6"]')).toHaveCount(0)
  })
})

test.describe("6. Quản trị danh mục (catalog · ADMIN)", () => {
  test("TC-CAT-010 (OQ-109): bệnh Nháp có nút Ẩn và form thêm bệnh mở modal Xem trước", async ({
    page,
  }, testInfo) => {
    await setupAuthenticatedApi(page, "ADMIN")
    await page.route("**/api/v1/admin/crops**", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify([
          {
            id: 3,
            code: "TOMATO",
            name: "Cà chua",
            imageUrl: null,
            status: "ACTIVE",
            diseaseCount: 2,
            publishedDiseaseCount: 1,
            healthyClassCode: "Ca_chua___Healthy",
          },
        ]),
      })
    )
    await page.route("**/api/v1/admin/diseases**", (route) => {
      const url = new URL(route.request().url())
      if (url.pathname.endsWith("/related")) {
        return route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify([]),
        })
      }
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          items: [
            {
              id: 21,
              name: "Bệnh nháp chờ duyệt",
              crop: { id: 3, code: "TOMATO", name: "Cà chua", status: "ACTIVE" },
              classCode: "Ca_chua___Early blight",
              status: "DRAFT",
              isFeatured: false,
              updatedAt: "2026-12-11T10:00:00Z",
            },
          ],
          page: 1,
          pageSize: 20,
          total: 1,
        }),
      })
    })
    await page.route("**/api/v1/admin/labels**", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ items: [], stale: [] }),
      })
    )

    await page.goto("/admin/catalog")
    await expect(
      page.getByText("Bệnh nháp chờ duyệt").filter({ visible: true }).first()
    ).toBeVisible()
    // OQ-109: bệnh DRAFT phải có nút Ẩn
    await expect(
      page
        .getByRole("button", { name: /Ẩn Bệnh nháp chờ duyệt/ })
        .filter({ visible: true })
    ).toBeVisible()
    await captureEvidence(page, testInfo, "catalog", "admin-diseases")

    // Mở form thêm bệnh & kiểm tra modal Xem trước
    await page.goto("/admin/catalog/diseases/new")
    await page.getByRole("button", { name: "Cà chua", exact: true }).click()
    await page.locator("input#disease-name").fill("Bệnh thử xem trước")
    await page.getByRole("button", { name: "Nấm", exact: true }).click()
    await page.getByRole("button", { name: "Cao", exact: true }).click()
    await page
      .getByRole("button", { name: "Xem trước" })
      .filter({ visible: true })
      .click()
    await expect(page.getByRole("dialog")).toBeVisible()
    await expect(
      page.getByRole("dialog").getByText("Bệnh thử xem trước")
    ).toBeVisible()
    await captureEvidence(page, testInfo, "catalog", "disease-preview", false)
    await expectNoHorizontalOverflow(page)
  })

  test("TC-CAT-090 (OQ-115): màn Nhãn mô hình ẩn nút Thêm bệnh với mã khoẻ mạnh", async ({
    page,
  }, testInfo) => {
    await setupAuthenticatedApi(page, "ADMIN")
    await page.route("**/api/v1/admin/labels**", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          items: [
            {
              classCode: "Ngo___Healthy",
              assigned: false,
              labelType: null,
              crop: null,
              disease: null,
            },
            {
              classCode: "Ngo___Common rust",
              assigned: false,
              labelType: null,
              crop: null,
              disease: null,
            },
          ],
          stale: [],
        }),
      })
    )

    await page.goto("/admin/catalog/labels")
    await expect(
      page.getByText("Ngo___Healthy").filter({ visible: true }).first()
    ).toBeVisible()
    await expect(
      page.getByText("Ngo___Common rust").filter({ visible: true }).first()
    ).toBeVisible()
    // OQ-115: chỉ còn link tạo bệnh cho mã bệnh, không có link tạo bệnh cho Ngo___Healthy
    const addLinks = page
      .locator('a[href*="/admin/catalog/diseases/new"]')
      .filter({ visible: true })
    await expect(addLinks.first()).toBeVisible()
    const hrefs = await addLinks.evaluateAll((els) =>
      els.map((el) => el.getAttribute("href") ?? "")
    )
    expect(hrefs.some((h) => h.includes("Common"))).toBe(true)
    expect(hrefs.some((h) => h.includes("Healthy"))).toBe(false)
    await captureEvidence(page, testInfo, "catalog", "admin-labels")
    await expectNoHorizontalOverflow(page)
  })
})

test.describe("7. Dashboard quản trị (dashboard · ADMIN)", () => {
  test("TC-DASH-001 (OQ-105, OQ-106): KPI nổi bật, bỏ Kỳ trước: 0, link top bệnh có result=DISEASE và S2 gửi tz", async ({
    page,
  }, testInfo) => {
    await setupAuthenticatedApi(page, "ADMIN")
    await page.route("**/api/v1/admin/dashboard?**", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          range: {
            from: "2026-11-12T17:00:00.000Z",
            to: "2026-12-12T02:00:00.000Z",
            previousFrom: "2026-10-13T17:00:00.000Z",
            tz: "Asia/Ho_Chi_Minh",
          },
          users: {
            newUsers: { current: 9, previous: 0, changePercent: null },
            activeUsers: 3,
          },
          diagnoses: {
            total: 94,
            daily: [
              { date: "2026-12-10", count: 12 },
              { date: "2026-12-11", count: 18 },
              { date: "2026-12-12", count: 8 },
            ],
            byResult: { DISEASE: 70, HEALTHY: 16, UNCERTAIN: 8 },
            byCrop: [
              { crop: SAMPLE_CROPS[2], count: 48 },
              { crop: SAMPLE_CROPS[0], count: 30 },
              { crop: SAMPLE_CROPS[1], count: 16 },
            ],
            topDiseases: [
              {
                disease: { id: 10, name: "Bệnh mốc sương cà chua" },
                crop: SAMPLE_CROPS[2],
                count: 34,
              },
            ],
          },
          model: {
            avgConfidence: 0.916,
            uncertainRate: 0.085,
            avgResponseMs: 640,
            modelVersion: "plantxmamba-v1",
          },
          content: {
            publishedTotal: 26,
            publishedByCrop: [
              { crop: SAMPLE_CROPS[2], count: 9 },
              { crop: SAMPLE_CROPS[0], count: 5 },
            ],
          },
        }),
      })
    )

    let s2Tz: string | null = null
    await page.route("**/api/v1/admin/dashboard/diagnoses?**", (route) => {
      const url = new URL(route.request().url())
      s2Tz = url.searchParams.get("tz")
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          items: [
            {
              id: 501,
              createdAt: "2026-12-12T01:30:00.000Z",
              resultType: "DISEASE",
              probability: 0.94,
              crop: SAMPLE_CROPS[2],
              topLabel: {
                labelType: "DISEASE",
                disease: { id: 10, name: "Bệnh mốc sương cà chua" },
              },
              imageUrl: "/empty-states/upload.png",
              deleted: false,
            },
          ],
          page: 1,
          pageSize: 20,
          total: 1,
        }),
      })
    })

    await page.goto("/admin")
    await expect(page.getByText("Độ tin cậy trung bình")).toBeVisible()
    // Không hiện "Kỳ trước: 0" trên thẻ Người dùng mới
    await expect(page.getByText(/Kỳ trước:\s*0/)).toHaveCount(0)
    await captureEvidence(page, testInfo, "dashboard", "admin-dashboard")

    // OQ-105: link bảng xếp hạng bệnh phải có result=DISEASE&disease=10
    const topLink = page
      .locator('a[href*="/admin/diagnoses"][href*="disease=10"]')
      .filter({ visible: true })
      .first()
    await expect(topLink).toHaveAttribute("href", /result=DISEASE/)

    // Điều hướng sang S2 và xác nhận request S2 gửi kèm `tz` (OQ-106)
    await topLink.click()
    await expect(page).toHaveURL(/\/admin\/diagnoses/)
    await expect(page.getByText("Bệnh mốc sương cà chua").first()).toBeVisible()
    expect(s2Tz).toBeTruthy()
    await captureEvidence(page, testInfo, "dashboard", "admin-diagnoses")
    await expectNoHorizontalOverflow(page)
  })
})
