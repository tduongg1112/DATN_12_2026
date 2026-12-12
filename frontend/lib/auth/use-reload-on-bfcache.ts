"use client"

import * as React from "react"

/**
 * Tải lại trang khi trình duyệt khôi phục từ bfcache (`pageshow` có `persisted = true`).
 * Dùng cho các màn rời đi bằng điều hướng cả trang (nút "Tiếp tục với Google", BR-09) để bấm
 * Back ở trang chọn tài khoản Google không bị kẹt hoặc rơi vào error boundary.
 */
export function useReloadOnBfcacheRestore() {
  React.useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload()
    }
    window.addEventListener("pageshow", onPageShow)
    return () => window.removeEventListener("pageshow", onPageShow)
  }, [])
}
