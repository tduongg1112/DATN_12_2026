import type { HealthStatus as HealthStatusValue } from "@/lib/types/domain"

import { StatusTag, type Tone } from "./status-tag"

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
