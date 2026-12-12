import { mkdirSync } from "node:fs"
import { resolve } from "node:path"
import { deflateSync } from "node:zlib"
import { expect, type Page, type TestInfo } from "@playwright/test"

/** Tạo chuỗi JWT giả có payload `{ sub, role }` cho `decodeAccessToken` phía client. */
export function makeTestJwt(sub: number, role: "USER" | "ADMIN"): string {
  const encode = (obj: object) =>
    Buffer.from(JSON.stringify(obj)).toString("base64url")
  return `${encode({ alg: "HS256", typ: "JWT" })}.${encode({ sub, role })}.sig`
}

/** Sinh ảnh PNG thật 16×16 màu xanh lá (đủ chữ ký PNG + giải mã được bằng `createImageBitmap`). */
export function createValidPng(width = 16, height = 16): Buffer {
  const crcTable = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    }
    crcTable[n] = c >>> 0
  }
  const crc32 = (buf: Buffer) => {
    let c = 0xffffffff
    for (const byte of buf) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8)
    return (c ^ 0xffffffff) >>> 0
  }
  const chunk = (type: string, data: Buffer) => {
    const len = Buffer.alloc(4)
    len.writeUInt32BE(data.length, 0)
    const tag = Buffer.from(type, "ascii")
    const crc = Buffer.alloc(4)
    crc.writeUInt32BE(crc32(Buffer.concat([tag, data])), 0)
    return Buffer.concat([len, tag, data, crc])
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 2 // RGB
  const rowSize = 1 + width * 3
  const raw = Buffer.alloc(rowSize * height)
  for (let y = 0; y < height; y++) {
    const offset = y * rowSize
    raw[offset] = 0 // filter None
    for (let x = 0; x < width; x++) {
      raw[offset + 1 + x * 3] = 0x5c
      raw[offset + 2 + x * 3] = 0x8d
      raw[offset + 3 + x * 3] = 0x43
    }
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ])
}

/** Tệp GIF giả đuôi `.jpg` để kiểm tra `checkImageFile` (OQ-99). */
export const FAKE_GIF_BUFFER = Buffer.from("GIF89a\x01\x00\x01\x00\x00\x00\x00;")

/** Chụp ảnh Evidence v4 vào `docs/<feature>/evidence/ui-v4/` khi bật `CAPTURE_EVIDENCE=1`. */
export async function captureEvidence(
  page: Page,
  testInfo: TestInfo,
  feature: string,
  name: string,
  fullPage = true
): Promise<void> {
  if (process.env.CAPTURE_EVIDENCE !== "1") return
  const width = page.viewportSize()?.width ?? 1440
  const dir = resolve(
    process.cwd(),
    "..",
    "docs",
    feature,
    "evidence",
    "ui-v4"
  )
  mkdirSync(dir, { recursive: true })
  const path = resolve(dir, `${name}-${width}.png`)
  await page.screenshot({ path, fullPage, animations: "disabled" })
  void testInfo
}

/** Bảo đảm trang không tràn ngang ở cả desktop 1440 lẫn mobile 390. */
export async function expectNoHorizontalOverflow(page: Page): Promise<void> {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth
  )
  expect(overflow).toBeLessThanOrEqual(2)
}

export const SAMPLE_CROPS = [
  { id: 1, code: "RICE", name: "Lúa" },
  { id: 2, code: "CORN", name: "Ngô" },
  { id: 3, code: "TOMATO", name: "Cà chua" },
]

export const SAMPLE_DISEASE_CARD = {
  id: 10,
  name: "Bệnh mốc sương cà chua",
  crop: SAMPLE_CROPS[2],
  severity: "HIGH",
  summary:
    "Bệnh do nấm Phytophthora infestans gây vết cháy nâu đen lan nhanh khi ẩm độ cao.",
  coverImageUrl: null,
  trending: true,
}

export const SAMPLE_DISEASE_DETAIL = {
  id: 10,
  name: "Bệnh mốc sương cà chua",
  pathogen: "Phytophthora infestans",
  pathogenGroup: "FUNGUS",
  crop: SAMPLE_CROPS[2],
  severity: "HIGH",
  summary:
    "Bệnh do nấm Phytophthora infestans gây vết cháy nâu đen lan nhanh khi ẩm độ cao.",
  symptoms: "Vết bệnh xanh xám úng nước ở mép lá, chuyển nâu đen và có mốc trắng mặt dưới.",
  causes: "Thời tiết mát ẩm, sương đêm kéo dài, tán lá rậm thiếu thông thoáng.",
  prevention: "Trồng thưa, tỉa lá gốc, tưới gốc vào buổi sáng, luân canh cây trồng.",
  treatment: "Loại bỏ lá bệnh nặng và phun thuốc gốc đồng hoặc Mancozeb theo khuyến cáo.",
  images: [
    {
      url: "/empty-states/search-empty.png",
      caption:
        "Vết mốc sương mặt dưới lá cà chua · Ảnh: Donald Groth et al., CC BY 3.0",
    },
    {
      url: "/empty-states/upload.png",
      caption: "Giai đoạn bệnh lan rộng trên tán lá · Ảnh: Leafy Archive, CC BY 4.0",
    },
  ],
  related: [
    {
      id: 11,
      name: "Bệnh đốm vòng cà chua",
      crop: SAMPLE_CROPS[2],
      severity: "MEDIUM",
      summary: "Vết đốm nâu có vòng đồng tâm trên lá già.",
      coverImageUrl: null,
      trending: false,
    },
  ],
}

/** Dựng phiên đăng nhập giả lập sạch cho `USER` hoặc `ADMIN` qua `page.route`. */
export async function setupAuthenticatedApi(
  page: Page,
  role: "USER" | "ADMIN" = "USER"
): Promise<void> {
  const token = makeTestJwt(role === "ADMIN" ? 1 : 42, role)
  const profile = {
    id: role === "ADMIN" ? 1 : 42,
    fullName: role === "ADMIN" ? "Quản trị viên Leafy" : "Nguyễn Văn Nông",
    email: role === "ADMIN" ? "admin@leafy.test" : "user@leafy.test",
    avatarUrl: null,
    role,
    hasPassword: true,
    locale: "vi",
  }

  await page.route("**/api/v1/**", async (route) => {
    const req = route.request()
    const url = new URL(req.url())
    const path = url.pathname.replace(/^\/api\/v1/, "")
    const method = req.method()

    if (path === "/auth/refresh" && method === "POST") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ accessToken: token }),
      })
    }
    if (path === "/auth/logout" && method === "POST") {
      return route.fulfill({ status: 204, body: "" })
    }
    if (path === "/users/me" && method === "GET") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(profile),
      })
    }
    if (path === "/users/me" && method === "PATCH") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(profile),
      })
    }
    if (path === "/notifications" && method === "GET") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ items: [], unreadCount: 0, page: 1, pageSize: 20, total: 0 }),
      })
    }
    if (path === "/notifications/unread-count" && method === "GET") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ count: 0 }),
      })
    }
    if (path === "/crops" && method === "GET") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(SAMPLE_CROPS),
      })
    }
    if (path === "/diseases" && method === "GET") {
      const q = url.searchParams.get("q") ?? ""
      const items = q.includes("khongton") ? [] : [SAMPLE_DISEASE_CARD]
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          items,
          page: 1,
          pageSize: 20,
          total: items.length,
        }),
      })
    }
    if (path === "/diseases/10" && method === "GET") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(SAMPLE_DISEASE_DETAIL),
      })
    }
    return route.fulfill({
      status: 404,
      contentType: "application/json",
      body: JSON.stringify({
        statusCode: 404,
        code: "NOT_FOUND",
        message: "Không tìm thấy dữ liệu",
      }),
    })
  })
}
