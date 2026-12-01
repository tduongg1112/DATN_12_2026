"use client"

import * as React from "react"

/**
 * Kích thước thật của một phần tử (ResizeObserver), để vẽ biểu đồ SVG theo điểm ảnh, không
 * kéo giãn (nét 2, điểm tròn 6, bo góc 4 giữ đúng cỡ ở mọi bề rộng; DS 7.19). Chưa đo xong
 * thì `0 × 0`.
 */
export function useElementSize<T extends HTMLElement>() {
  const ref = React.useRef<T>(null)
  const [size, setSize] = React.useState({ width: 0, height: 0 })

  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => {
      const width = Math.round(entry.contentRect.width)
      const height = Math.round(entry.contentRect.height)
      setSize((prev) =>
        prev.width === width && prev.height === height
          ? prev
          : { width, height }
      )
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return [ref, size] as const
}
