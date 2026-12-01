"use client"

import * as React from "react"

import { I18N_TEXT } from "./common-text"
import { useText } from "./use-locale"

/**
 * Đặt tiêu đề tab trình duyệt theo ngôn ngữ đang dùng (specs_i18n mục 5, TC-I18N-037).
 * `metadata` của trang chỉ chạy ở server nên luôn là bản tiếng Việt trong HTML tĩnh; hook này
 * ghi đè `document.title` ở client và ghi lại khi đổi ngôn ngữ. Next đọc `document.title` để
 * thông báo chuyển trang cho trình đọc màn hình (docs Next 16, accessibility "Route Announcements").
 * `title` rỗng thì dùng tiêu đề mặc định của app.
 */
export function useDocumentTitle(title: string | null | undefined): void {
  const { APP } = useText(I18N_TEXT)
  React.useEffect(() => {
    document.title = title ? APP.TITLE(title) : APP.DEFAULT_TITLE
  }, [title, APP])
}
