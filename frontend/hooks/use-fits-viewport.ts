"use client"

import * as React from "react"

import { useElementSize } from "./use-element-size"

/** Cách 24 ở trên (`top-6`) + chừa 24 ở dưới; v3 không còn thanh trên vùng nội dung (DS3-05). */
const DEFAULT_CHROME = 24 + 24

function subscribeResize(onChange: () => void) {
  window.addEventListener("resize", onChange)
  return () => window.removeEventListener("resize", onChange)
}

/** Chiều cao khung nhìn, đọc lại khi đổi kích thước cửa sổ (0 khi dựng trên server). */
function useViewportHeight() {
  return React.useSyncExternalStore(
    subscribeResize,
    () => window.innerHeight,
    () => 0
  )
}

/**
 * Cột phải của màn chi tiết chỉ dính khi cả cột vừa khung nhìn (DS 6.5 bản 2.1, Dương chốt
 * 30/11 ở R2a): cao hơn thì cuộn cùng trang để phần cuối cột không bị che. Gắn `ref` vào cột
 * rồi chỉ thêm lớp `sticky` khi `fits`. Cột đang `display: contents` hoặc ẩn đo ra 0 nên
 * `fits` là `false`.
 */
export function useFitsViewport<T extends HTMLElement>(chrome = DEFAULT_CHROME) {
  const [ref, size] = useElementSize<T>()
  const viewportHeight = useViewportHeight()
  const fits = size.height > 0 && size.height <= viewportHeight - chrome
  return [ref, fits] as const
}
