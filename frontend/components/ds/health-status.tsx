"use client"

import type { HealthStatus as HealthStatusValue } from "@/lib/types/domain"

import { StatusTag, type Tone } from "./status-tag"
import { UI_TEXT, useText } from "@/lib/i18n"

/**
 * Tình trạng sức khoẻ cây theo Bảng 4.8 (C4). Chữ dùng đúng tên trong bảng, ở `UI_TEXT.HEALTH_STATUS`
 * (`lib/i18n/common-text.ts`, hai bản vi/en).
 * Ánh xạ màu Dương chốt 21/11, đổi tên tone theo DS 2.4 (DS2-07).
 */
export const HEALTH_STATUS_TONE: Record<HealthStatusValue, Tone> = {
  NOT_DIAGNOSED: "info",
  HEALTHY: "success",
  DISEASED: "danger",
  TREATING: "warning",
  RECOVERED: "success",
}

export function HealthStatus({
  status,
  className,
}: {
  status: HealthStatusValue
  className?: string
}) {
  const label = useText(UI_TEXT).HEALTH_STATUS[status]
  const tone = HEALTH_STATUS_TONE[status]
  return (
    <StatusTag tone={tone} className={className}>
      {label}
    </StatusTag>
  )
}
