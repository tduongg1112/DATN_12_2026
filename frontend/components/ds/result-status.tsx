"use client"

import { RESULT_STATUS_DISPLAY } from "@/lib/diagnosis/text"
import type { ResultType } from "@/lib/types/diagnosis"

import { StatusTag } from "./status-tag"
import { useText } from "@/lib/i18n"

/**
 * Dạng kết quả chẩn đoán bằng cả màu lẫn chữ (Bảng 4.4), vẽ bằng `StatusTag` (DS 7.6).
 * Chữ và tông theo OQ-40, tên tone theo DS 2.4 (DS2-07). Đặt trên ảnh được vì tag có nền
 * riêng (DS 5.3).
 */
export function ResultStatus({
  resultType,
  className,
}: {
  resultType: ResultType
  className?: string
}) {
  const { label, tone } = useText(RESULT_STATUS_DISPLAY)[resultType]
  return (
    <StatusTag
      // v4 (Figma U4, DS4-06): "Phát hiện bệnh" là viên viền + chấm Clay, "Chưa xác định" là
      // viên Mist không chấm; ánh xạ tone trong RESULT_STATUS_DISPLAY giữ nguyên cho chỗ khác.
      tone={resultType === "UNCERTAIN" ? "info" : tone}
      look={resultType === "DISEASE" ? "outline" : "soft"}
      dot={resultType === "UNCERTAIN" ? false : undefined}
      className={className}
    >
      {label}
    </StatusTag>
  )
}
