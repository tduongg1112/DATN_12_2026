"use client"

import * as React from "react"

import { useLocale } from "./use-locale"

/**
 * Đặt `<html lang>` theo ngôn ngữ đang dùng (specs_i18n mục 5, DS 7.20). HTML prerender luôn
 * là `lang="vi"` (`app/layout.tsx`); sau khi hydrate thì đổi theo lựa chọn đã lưu.
 */
export function HtmlLang() {
  const locale = useLocale()
  React.useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])
  return null
}
