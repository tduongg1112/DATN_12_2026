import { cn } from "@/lib/utils"

import { Progress } from "./progress"

/**
 * Thanh độ tin cậy (DS 7.16): cao 8, bo full, rãnh `bg-neutral`, phần đầy là sọc chéo
 * `bg-stripe-brand` (chỗ duy nhất còn dùng sọc). Luôn có số `%` đi kèm: `type-h4` ở trang
 * kết quả (`size="lg"`), `type-body font-medium` trong danh sách (`size="sm"`).
 * `role="meter"` cùng `aria-valuenow`.
 */
export function ConfidenceMeter({
  value,
  label,
  size = "lg",
  className,
}: {
  /** Xác suất 0–1. */
  value: number
  /** Tên cho trình đọc màn hình, vd "Độ tin cậy". */
  label: string
  size?: "lg" | "sm"
  className?: string
}) {
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100)
  return (
    <div className={cn("flex items-center gap-3", className)}>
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
      <span
        aria-hidden
        className={cn(
          "shrink-0 text-right text-fg tabular-nums",
          size === "lg" ? "min-w-14 type-h4" : "min-w-10 type-body font-medium"
        )}
      >
        {percent}%
      </span>
    </div>
  )
}

/**
 * Đang phân tích ảnh: thanh tiến trình chạy lặp (DS 7.15, DS §8 "Chỉnh ảnh, đang phân
 * tích"), không hiện phần trăm giả. Giữ tên cũ để màn chưa chuyển vẫn dùng được.
 */
export function ProgressMeter({
  label,
  className,
}: {
  label: string
  className?: string
}) {
  return <Progress label={label} className={className} />
}
