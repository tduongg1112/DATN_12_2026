import type { Metadata, Viewport } from "next"
import { Geist_Mono, Google_Sans_Flex } from "next/font/google"

import "./globals.css"
import { Providers } from "@/components/providers"
import { PRODUCT_NAME } from "@/lib/brand"
import { cn } from "@/lib/utils"
// Metadata chỉ chạy ở server nên dùng bản tiếng Việt; client đổi tiêu đề bằng `useDocumentTitle`.
import { I18N_TEXT } from "@/lib/i18n/common-text"

// DS 3.1 bản v3 (DS3-13 thay phần chữ của DS3-01): Google Sans Flex cho chữ, Geist Mono cho chữ
// số; cả hai là font biến thiên. Google Sans Flex có bộ vietnamese; thêm trục `opsz` để nét chữ tự
// chỉnh theo cỡ (chữ nhỏ thưa và rõ hơn, tiêu đề gọn hơn). next/font tự host, không cần gói thêm.
// Build báo "Failed to find font override values for font `Google Sans Flex`": next/font chưa có
// số đo của font này nên không dựng font dự phòng chỉnh cỡ; vô hại, lúc font chưa tải xong thì
// dùng chuỗi dự phòng của `--font-family-sans` trong `styles/tokens.css`.
const googleSansFlex = Google_Sans_Flex({
  subsets: ["latin", "vietnamese"],
  axes: ["opsz"],
  variable: "--font-google-sans-flex",
  display: "swap",
})
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
})

export const metadata: Metadata = {
  title: {
    default: I18N_TEXT.vi.APP.DEFAULT_TITLE,
    template: I18N_TEXT.vi.APP.TITLE("%s"),
  },
  description: I18N_TEXT.vi.APP.DESCRIPTION,
  // Bản app PWA (docs/mobile_app_plan.md M1). Manifest ở `app/manifest.ts`; iOS đọc thêm hai
  // khoá dưới: icon màn hình chính và cách mở toàn màn. Thanh trạng thái `default` (chữ tối trên
  // nền sáng, hợp thanh trên sáng của v3, DS3-10; không dùng `black-translucent`): nội dung bắt
  // đầu dưới thanh trạng thái nên khung từ 768 (chưa chừa safe-area trên) không bị đè trên iPad.
  icons: { apple: "/icons/apple-touch-icon.png" },
  appleWebApp: {
    capable: true,
    title: PRODUCT_NAME,
    statusBarStyle: "default",
  },
}

// viewport-fit=cover cho safe-area. theme-color = --surface-canvas (#E9EBDD), cùng màu nền
// trang và thanh trên mobile của v3 (DS3-10). Metadata không đọc được biến CSS.
// Không đặt `interactiveWidget`: mặc định (`resizes-visual`) để dock và nút dính đáy nằm sau bàn
// phím ảo, không trồi lên che ô đang nhập.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#E9EBDD",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={cn("antialiased", googleSansFlex.variable, geistMono.variable)}
    >
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
