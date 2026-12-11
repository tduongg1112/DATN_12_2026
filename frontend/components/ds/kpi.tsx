import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * KPI trong thẻ (DS 7.18, v4): nhãn `type-label text-fg-subtlest` (viết hoa 12); số `type-kpi`
 * (44, nét 400, số cùng bề rộng) kèm đơn vị `type-body-sm text-fg-subtlest` cách 4, căn đáy; so
 * sánh kỳ trước (tag tone) tuỳ chọn. Các thẻ KPI cùng hàng có cùng cấu trúc nên số nằm cùng một
 * hàng. KPI chính của màn đặt trong `<Card tone="inverse">` thì nơi dùng tự đổi màu số sang Sprout.
 */
export function Kpi({
  label,
  value,
  unit,
  trend,
  className,
}: {
  label: React.ReactNode
  value: React.ReactNode
  unit?: React.ReactNode
  /** Tag so sánh kỳ trước (StatusTag), tuỳ chọn. */
  trend?: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("grid min-w-0 grid-cols-1 gap-2", className)}>
      <p className="m-0 type-label text-fg-subtlest">{label}</p>
      <p className="m-0 flex flex-wrap items-baseline gap-1">
        <span className="type-kpi text-fg-strong">{value}</span>
        {unit && <span className="type-body-sm text-fg-subtlest">{unit}</span>}
      </p>
      {trend && <div className="mt-1">{trend}</div>}
    </div>
  )
}
