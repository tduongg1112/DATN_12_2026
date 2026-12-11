"use client"

import * as React from "react"

/** Mốc bề rộng của feature cây trồng (khớp mốc Tailwind `md`, `xl`). */
export const MEDIA = {
  /** Từ 768: bản rộng (khung U*), dưới là mobile (khung M*). */
  wide: "(min-width: 48rem)",
  /** Từ 1280: form thêm, sửa cây tách thẻ "Ảnh đại diện" sang cột phải (U5b). */
  split: "(min-width: 80rem)",
} as const

/**
 * Đúng khi khung nhìn khớp `query`. Chỉ dùng cho khối mà bản rộng và mobile khác hẳn cấu trúc
 * (khác cấp màu, khác số thẻ), nơi lớp `md:` không đủ. Các view dùng hook này đều chỉ vẽ ở client
 * (đọc `useSearchParams` hoặc chờ dữ liệu), nên giá trị đúng ngay lần vẽ đầu, không nháy.
 */
export function useMediaQuery(query: string): boolean {
  return React.useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query)
      list.addEventListener("change", onChange)
      return () => list.removeEventListener("change", onChange)
    },
    () => window.matchMedia(query).matches,
    () => false
  )
}
