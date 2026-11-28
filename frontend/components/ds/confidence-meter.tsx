import { cn } from "@/lib/utils"

/**
 * Thanh độ tin cậy (DS 7.16): cao 8, bo full, rãnh `bg-neutral`, phần đầy là sọc chéo
 * `bg-stripe-brand` (chỗ duy nhất còn dùng sọc). Luôn có số `%` đi kèm (DS 9.2: số nguyên,
 * không cách). `role="meter"` cùng `aria-valuenow`.
 * - `lg` (trang kết quả): nhãn `label` hiện bên trái, số `type-h4` bên phải nhãn, thanh ở dưới.
 * - `sm` (trong danh sách): chỉ có thanh, số `type-body font-medium` bên phải thanh; `label`
 *   chỉ dành cho trình đọc màn hình.
 */
export function ConfidenceMeter({
  value,
  label,
  size = "lg",
  className,
}: {
  /** Xác suất 0–1. */
  value: number
  /** Nhãn, vd "Độ tin cậy". */
  label: string
  size?: "lg" | "sm"
  className?: string
}) {
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100)
  const bar = (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-valuetext={`${percent}%`}
      className="relative h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-neutral"
    >
      <span
        className="absolute inset-y-0 left-0 rounded-full bg-stripe-brand"
        style={{ width: `${percent}%` }}
      />
    </div>
  )

  if (size === "sm") {
    return (
      <div className={cn("flex items-center gap-3", className)}>
        {bar}
        <span
          aria-hidden
          className="min-w-10 shrink-0 text-right type-body font-medium text-fg tabular-nums"
        >
          {percent}%
        </span>
      </div>
    )
  }

  return (
    <div className={cn("grid gap-2", className)}>
      <div aria-hidden className="flex items-baseline justify-between gap-3">
        <span className="type-body text-fg-subtle">{label}</span>
        <span className="type-h4 text-fg tabular-nums">{percent}%</span>
      </div>
      {bar}
    </div>
  )
}
