import { cn } from "@/lib/utils"

/**
 * Thanh độ tin cậy (DS 7.16 bản 2.1): cao 8, bo full, rãnh `bg-neutral`, phần đầy là sọc chéo
 * `bg-stripe-brand` (chỗ duy nhất còn dùng sọc). Luôn có số `%` đi kèm (DS 9.2: số nguyên,
 * không cách), làm tròn **xuống** như `formatPercent` (lượt 0,895 với ngưỡng 0,9 hiện 89%,
 * không hiện 90%; sửa ở R2a, trước đó làm tròn thường). `role="meter"` cùng `aria-valuenow`.
 * - `lg` (card kết quả): hộp phụ trong card (nền `surface-subtle`, viền `border-line-subtlest`,
 *   bo 8, padding 16): nhãn `type-body font-medium` bên trái, số `type-h3 font-semibold` bên phải,
 *   thanh ở dưới.
 * - `sm` (trong danh sách): chỉ có thanh, số `type-body font-medium` bên phải thanh; `label`
 *   chỉ dành cho trình đọc màn hình.
 * - `tone="inverse"` (card kết quả nền tối v3, DS3-08, Figma U3): không có hộp; số
 *   `type-h2 font-semibold type-num` màu nhấn `accent-bold` bên trái, nhãn `text-fg-inverse-subtle`
 *   trên thanh bên phải; rãnh `surface-inverse-hover`, phần đầy `accent-bold` (không sọc).
 */
export function ConfidenceMeter({
  value,
  label,
  size = "lg",
  tone = "default",
  className,
}: {
  /** Xác suất 0–1. */
  value: number
  /** Nhãn, vd "Độ tin cậy". */
  label: string
  size?: "lg" | "sm"
  /** `inverse`: đặt trên nền tối (`bg-surface-inverse`), chỉ cỡ `lg`. */
  tone?: "default" | "inverse"
  className?: string
}) {
  const inverse = tone === "inverse"
  // `1e-6` bù sai số dấu phẩy động (0,29 × 100 = 28,999…), như `formatPercent`.
  const percent = Math.floor(Math.min(1, Math.max(0, value)) * 100 + 1e-6)
  const bar = (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-valuetext={`${percent}%`}
      className={cn(
        "relative h-2 min-w-0 flex-1 overflow-hidden rounded-full",
        inverse ? "bg-surface-inverse-hover" : "bg-neutral"
      )}
    >
      <span
        className={cn(
          "absolute inset-y-0 left-0 rounded-full",
          inverse ? "bg-accent-bold" : "bg-stripe-brand"
        )}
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

  if (inverse) {
    return (
      <div className={cn("flex items-center gap-5", className)}>
        <span
          aria-hidden
          className="shrink-0 type-h2 font-semibold text-accent-bold type-num"
        >
          {percent}%
        </span>
        <div className="grid min-w-0 flex-1 gap-2">
          <span aria-hidden className="type-body text-fg-inverse-subtle">
            {label}
          </span>
          {bar}
        </div>
      </div>
    )
  }

  return (
    <div
      className={cn(
        "grid gap-3 rounded-md border border-line-subtlest bg-surface-subtle p-4",
        className
      )}
    >
      <div aria-hidden className="flex items-baseline justify-between gap-3">
        <span className="type-body font-medium text-fg">{label}</span>
        <span className="type-h3 font-semibold text-fg tabular-nums">{percent}%</span>
      </div>
      {bar}
    </div>
  )
}
