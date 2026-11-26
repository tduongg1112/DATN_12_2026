import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * KPI trong card (DS 7.18): nhãn `type-body text-fg-subtle`; số `type-h2` kèm đơn vị
 * `type-footnote text-fg-subtlest` cách 4, căn đáy; so sánh kỳ trước (tag tone) tuỳ chọn.
 * `hero`: một số hero cho cả màn, `type-h0 font-light`.
 */
export function Kpi({
  label,
  value,
  unit,
  trend,
  hero = false,
  className,
}: {
  label: React.ReactNode
  value: React.ReactNode
  unit?: React.ReactNode
  /** Tag so sánh kỳ trước (StatusTag), tuỳ chọn. */
  trend?: React.ReactNode
  hero?: boolean
  className?: string
}) {
  return (
    <div className={cn("grid gap-1", className)}>
      <p className="m-0 type-body text-fg-subtle">{label}</p>
      <p className="m-0 flex flex-wrap items-baseline gap-1">
        <span
          className={cn(
            "text-fg tabular-nums",
            hero ? "type-h0 font-light" : "type-h2"
          )}
        >
          {value}
        </span>
        {unit && <span className="type-footnote text-fg-subtlest">{unit}</span>}
      </p>
      {trend && <div className="mt-1">{trend}</div>}
    </div>
  )
}
