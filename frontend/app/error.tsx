"use client"

import * as React from "react"

import { ErrorState } from "@/components/ds/states"
import { CLIENT_ERRORS } from "@/lib/api"
import { useReloadOnBfcacheRestore } from "@/lib/auth/use-reload-on-bfcache"
import { useText } from "@/lib/i18n"

/**
 * Lỗi không lường trước khi hiển thị trang (design_system/screens/auth.md "Màn dùng chung"):
 * nền `canvas`, `ErrorState` trong vùng nội dung (padding 16 / 24 / 32, tối đa 1216), cho thử
 * lại (DS 7.14). Ghi log lỗi để điều tra và tải lại nếu trang được khôi phục từ bfcache.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error
  reset: () => void
}) {
  useReloadOnBfcacheRestore()
  React.useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="min-h-dvh bg-canvas px-4 pt-4 pb-12 md:px-6 md:pt-6 lg:px-8">
      <div className="mx-auto w-full max-w-(--size-container)">
        <ErrorState
          message={useText(CLIENT_ERRORS).INTERNAL_ERROR}
          onRetry={reset}
        />
      </div>
    </main>
  )
}
