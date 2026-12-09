import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * KPI trong card (DS 7.18 bản v3): nhãn `type-footnote font-semibold text-fg-subtle`; số
 * `type-h2 type-num font-semibold` (Geist Mono) kèm đơn vị `type-body text-fg-subtlest` cách 4, căn đáy; so sánh kỳ
 * trước (tag tone) tuỳ chọn. Các card KPI cùng hàng có cùng cấu trúc nên số nằm cùng một hàng.
 * Bản 2.1 không có số hero (prop `hero` của v2 đã xoá ở R3).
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
    <div className={cn("grid min-w-0 grid-cols-1 gap-1", className)}>
      <p className="m-0 type-footnote font-semibold text-fg-subtle">{label}</p>
      <p className="m-0 flex flex-wrap items-baseline gap-1">
        <span className="type-h2 type-num font-semibold text-fg-strong">{value}</span>
        {unit && <span className="type-body text-fg-subtlest">{unit}</span>}
      </p>
      {trend && <div className="mt-1">{trend}</div>}
    </div>
  )
}
