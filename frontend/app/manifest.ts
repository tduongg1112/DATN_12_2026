import type { MetadataRoute } from "next"

import { PRODUCT_NAME } from "@/lib/brand"
// Manifest sinh lúc build (route tĩnh), không đọc ngôn ngữ người dùng nên dùng bản tiếng Việt.
import { I18N_TEXT } from "@/lib/i18n/common-text"

/**
 * Web app manifest cho bản app PWA (TD-02 chốt PWA, docs/mobile_app_plan.md M1). Trình duyệt
 * cho cài lên màn hình chính khi có manifest này và trang chạy HTTPS (Next 16
 * `02-guides/progressive-web-apps.md`). Route tĩnh: không đọc request, dùng được với bản tĩnh.
 * - `theme_color` trùng `viewport.themeColor` (#282828, thanh trên tối); `background_color` là
 *   nền trang dưới 768 (#F7F7F7, `styles/mobile.css`) để màn chờ khi mở app cùng màu với app.
 * - Icon sinh từ `LogoGlyph` (`components/ds/logo.tsx`) trên nền `bg-highlight`; bản `maskable`
 *   để hình trong vùng an toàn khi Android cắt theo hình của máy.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: PRODUCT_NAME,
    short_name: PRODUCT_NAME,
    description: I18N_TEXT.vi.APP.DESCRIPTION,
    lang: "vi",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#F7F7F7",
    theme_color: "#282828",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  }
}
