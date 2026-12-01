"use client"

import * as React from "react"

import { Alert } from "@/components/ds/alert"
import { Progress } from "@/components/ds/progress"
import { Button } from "@/components/ui/button"
import { DIAGNOSIS_TEXT } from "@/lib/diagnosis/text"
import { useText } from "@/lib/i18n"

/** Quá 10 giây thì thêm câu trấn an và nút huỷ (design_system/screens/diagnosis.md S4). */
const SLOW_AFTER_MS = 10_000

/**
 * S4 Đang phân tích (BR-07, BR-08): khối trạng thái ngay dưới ảnh, không che ảnh (DS 8).
 * Thanh tiến trình chạy lặp (DS 7.15), không hiện phần trăm giả. Gắn `key` mới cho mỗi lần
 * gửi để đếm lại 10 giây.
 */
export function AnalyzingPanel({ onCancel }: { onCancel: () => void }) {
  const T = useText(DIAGNOSIS_TEXT)
  const [slow, setSlow] = React.useState(false)

  React.useEffect(() => {
    const timer = window.setTimeout(() => setSlow(true), SLOW_AFTER_MS)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <div className="grid gap-3" aria-live="polite">
      <Progress label={T.ANALYZING} />
      <p className="m-0 type-body font-medium text-fg">{T.ANALYZING}</p>
      {slow && (
        <>
          <p className="m-0 type-body text-fg-subtle">{T.ANALYZING_SLOW}</p>
          <Button
            variant="secondary-gray"
            className="max-md:w-full md:justify-self-start"
            onClick={onCancel}
          >
            {T.CANCEL}
          </Button>
        </>
      )}
    </div>
  )
}

/**
 * S4 lỗi (BR-08, BR-10, BR-11; TD-26): alert `danger` (DS 7.12) ngay chỗ khối trạng thái, ảnh
 * vẫn giữ. Lỗi tạm thời (AI bận, mất mạng) có Primary "Thử lại" gửi lại đúng ảnh cũ và
 * Secondary Gray "Chụp lại"; lỗi do ảnh chỉ có Primary "Chụp lại". Nút căn phải như footer
 * card; mobile xếp dọc, rộng hết, nút chính ở trên.
 */
export function AnalysisErrorPanel({
  message,
  onRetry,
  onRetake,
}: {
  message: string
  /** Không có: lỗi do ảnh, nút chính là "Chụp lại". */
  onRetry?: () => void
  onRetake: () => void
}) {
  const T = useText(DIAGNOSIS_TEXT)
  return (
    <div className="grid gap-4">
      <Alert tone="danger" role="alert" title={message} />
      <div className="flex flex-col-reverse gap-3 md:flex-row md:justify-end md:gap-2">
        {onRetry ? (
          <>
            <Button variant="secondary-gray" onClick={onRetake}>
              {T.RETAKE}
            </Button>
            <Button onClick={onRetry}>{T.RETRY}</Button>
          </>
        ) : (
          <Button onClick={onRetake}>{T.RETAKE}</Button>
        )}
      </div>
    </div>
  )
}
