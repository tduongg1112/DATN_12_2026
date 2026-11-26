import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type IconTone = "accent" | "neutral" | "warm" | "severe"

interface StatRowProps {
  icon: LucideIcon
  title: string
  sub?: string
  value?: string | number
  unit?: string
  /** accent: đang hoạt động; neutral: không hoạt động. */
  tone?: IconTone
  className?: string
}

const ICON_TONE: Record<IconTone, string> = {
  accent: "bg-brand-subtlest text-icon-brand",
  neutral: "bg-neutral-subtlest text-icon",
  warm: "bg-warning-subtlest text-icon-warning",
  severe: "bg-danger-subtlest text-icon-danger",
}

/**
 * **Wrapper tạm** (docs/ui_v2_migration.md mục 5): hàng có icon đầu hàng, vẽ lại theo DS v2
 * (icon trong ô tròn 40, DS 5.1; số theo KPI 7.18). Code mới dùng `InfoRow` hoặc `Kpi`.
 * Xoá ở U3.
 */
export function StatRow({
  icon: Icon,
  title,
  sub,
  value,
  unit,
  tone = "accent",
  className,
}: StatRowProps) {
  return (
    <div
      className={cn(
        "flex min-w-0 items-center gap-3 border-line-subtlest not-first:mt-3 not-first:border-t not-first:pt-3",
        className
      )}
    >
      <span
        className={cn("grid size-10 shrink-0 place-items-center rounded-full", ICON_TONE[tone])}
        aria-hidden
      >
        <Icon className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="m-0 type-body font-medium text-fg">{title}</p>
        {sub && <p className="m-0 type-footnote text-fg-subtlest">{sub}</p>}
      </div>
      {value !== undefined && (
        <span className="flex items-baseline gap-1 type-h4 text-fg tabular-nums">
          {value}
          {unit && <span className="type-footnote text-fg-subtlest">{unit}</span>}
        </span>
      )}
    </div>
  )
}
