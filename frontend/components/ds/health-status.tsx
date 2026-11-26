import type { HealthStatus as HealthStatusValue } from "@/lib/types/domain"

import { StatusTag, type Tone } from "./status-tag"

/**
 * Tên tone cũ (bản homai). **Alias tạm**: các bảng nhãn trong `lib/<feature>/text.ts` còn
 * dùng tên này; U2 của từng feature đổi sang `Tone` của DS v2 (docs/ui_v2_migration.md).
 */
export type StatusTone = "healthy" | "watch" | "severe" | "info"

/** Đổi tên tone cũ sang tone DS v2, giữ nguyên ánh xạ nhãn đã chốt (DS2-07). */
const LEGACY_TONE: Record<StatusTone, Tone> = {
  healthy: "success",
  watch: "warning",
  severe: "danger",
  info: "info",
}

/**
 * Viên trạng thái có chấm. **Wrapper tạm** của `StatusTag` (DS 7.6) để nơi dùng cũ chạy
 * tiếp; nhận cả tone cũ lẫn tone DS v2. Luôn có chữ, không chỉ dùng màu.
 */
export function StatusPill({
  tone,
  children,
  className,
}: {
  tone: StatusTone | Tone
  children: React.ReactNode
  className?: string
}) {
  const resolved = tone in LEGACY_TONE ? LEGACY_TONE[tone as StatusTone] : (tone as Tone)
  return (
    <StatusTag tone={resolved} className={className}>
      {children}
    </StatusTag>
  )
}

/**
 * Tình trạng sức khoẻ cây theo Bảng 4.8 (C4). Chữ dùng đúng tên trong bảng.
 * Ánh xạ màu Dương chốt 21/11, đổi tên tone theo DS 2.4 (DS2-07).
 */
export const HEALTH_STATUS_DISPLAY: Record<
  HealthStatusValue,
  { label: string; tone: Tone }
> = {
  NOT_DIAGNOSED: { label: "Chưa chẩn đoán", tone: "info" },
  HEALTHY: { label: "Khoẻ mạnh", tone: "success" },
  DISEASED: { label: "Đang có bệnh", tone: "danger" },
  TREATING: { label: "Đang điều trị", tone: "warning" },
  RECOVERED: { label: "Đã khỏi", tone: "success" },
}

export function HealthStatus({
  status,
  className,
}: {
  status: HealthStatusValue
  className?: string
}) {
  const { label, tone } = HEALTH_STATUS_DISPLAY[status]
  return (
    <StatusTag tone={tone} className={className}>
      {label}
    </StatusTag>
  )
}
