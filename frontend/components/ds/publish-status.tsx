"use client"

import { CROP_STATUS_DISPLAY, PUBLISH_STATUS_DISPLAY } from "@/lib/catalog/text"
import type { CropStatus, PublishStatus } from "@/lib/types/catalog"

import { StatusTag } from "./status-tag"
import { useText } from "@/lib/i18n"

/**
 * Trạng thái bệnh (Nháp, Công khai, Ẩn) bằng cả màu lẫn chữ, vẽ bằng `StatusTag` (DS 7.6).
 * Ánh xạ nhãn → tone ở `lib/catalog/text.ts` (OQ-60, tên tone theo DS2-07).
 */
export function PublishStatusTag({
  status,
  className,
}: {
  status: PublishStatus
  className?: string
}) {
  const { label, tone } = useText(PUBLISH_STATUS_DISPLAY)[status]
  return (
    <StatusTag tone={tone} className={className}>
      {label}
    </StatusTag>
  )
}

/** Trạng thái loại cây (Hiển thị, Ẩn). */
export function CropStatusTag({
  status,
  className,
}: {
  status: CropStatus
  className?: string
}) {
  const { label, tone } = useText(CROP_STATUS_DISPLAY)[status]
  return (
    <StatusTag tone={tone} className={className}>
      {label}
    </StatusTag>
  )
}
