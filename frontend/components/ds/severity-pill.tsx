"use client"

import { SEVERITY_DISPLAY } from "@/lib/library/text"
import type { Severity } from "@/lib/types/domain"

import { StatusTag } from "./status-tag"
import { useText } from "@/lib/i18n"

/**
 * Mức độ nguy hại của bệnh bằng cả màu lẫn chữ (disease_library specs mục 5), vẽ bằng
 * `StatusTag` (DS 7.6). Chữ và tông theo OQ-38, tên tone theo DS 2.4 (DS2-07).
 */
export function SeverityPill({
  severity,
  className,
}: {
  severity: Severity
  className?: string
}) {
  const { label, tone } = useText(SEVERITY_DISPLAY)[severity]
  return (
    <StatusTag tone={tone} dot={false} className={className}>
      {label}
    </StatusTag>
  )
}
