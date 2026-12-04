import type { Metadata, Viewport } from "next"
import { Be_Vietnam_Pro } from "next/font/google"

import "./globals.css"
import { Providers } from "@/components/providers"
import { PRODUCT_NAME } from "@/lib/brand"
import { cn } from "@/lib/utils"
// Metadata chỉ chạy ở server nên dùng bản tiếng Việt; client đổi tiêu đề bằng `useDocumentTitle`.
import { I18N_TEXT } from "@/lib/i18n/common-text"

// DS 3.1 (DS2-01): font duy nhất, có bộ vietnamese. next/font tự host, không cần gói thêm.
const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-be-vietnam",
  display: "swap",
})

export const metadata: Metadata = {
  title: {
    default: I18N_TEXT.vi.APP.DEFAULT_TITLE,
    template: I18N_TEXT.vi.APP.TITLE("%s"),
  },
  description: I18N_TEXT.vi.APP.DESCRIPTION,
  // Bản app PWA (docs/mobile_app_plan.md M1). Manifest ở `app/manifest.ts`; iOS đọc thêm hai
  // khoá dưới: icon màn hình chính và cách mở toàn màn. Thanh trạng thái `black` (không dùng
  // `black-translucent`): nội dung bắt đầu dưới thanh trạng thái nên khung từ 768 (chưa chừa
  // safe-area trên) không bị đè khi cài trên iPad.
  icons: { apple: "/icons/apple-touch-icon.png" },
  appleWebApp: {
    capable: true,
    title: PRODUCT_NAME,
    statusBarStyle: "black",
  },
}

// viewport-fit=cover cho safe-area. theme-color = --surface-inverse (#282828), cùng màu
// sidebar và thanh trên mobile (docs/ui_v2_migration.md R5). Metadata không đọc được biến CSS.
// Không đặt `interactiveWidget`: mặc định (`resizes-visual`) để dock và nút dính đáy nằm sau bàn
// phím ảo, không trồi lên che ô đang nhập.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#282828",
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
      className={cn("antialiased", beVietnam.variable)}
    >
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
