import { cn } from "@/lib/utils"

/**
 * Thanh tiến trình (DS 7.15): cao 4, bo full, rãnh `bg-neutral` (gray-200), phần chạy
 * `bg-control-on`. Không biết tiến độ (`value` bỏ trống) thì một đoạn 30% chạy lặp, không
 * hiện phần trăm giả. Giảm chuyển động thì đứng yên.
 */
export function Progress({
  value,
  label,
  className,
}: {
  /** 0–100. Bỏ trống: chưa biết tiến độ. */
  value?: number
  /** Tên cho trình đọc màn hình. */
  label: string
  className?: string
}) {
  const known = value !== undefined
  const clamped = known ? Math.min(100, Math.max(0, value)) : 0
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={known ? 0 : undefined}
      aria-valuemax={known ? 100 : undefined}
      aria-valuenow={known ? Math.round(clamped) : undefined}
      className={cn(
        "relative h-1 w-full overflow-hidden rounded-full bg-neutral",
        className
      )}
    >
      {known ? (
        <span
          className="absolute inset-y-0 left-0 rounded-full bg-control-on transition-[width] duration-[var(--dur-base)] ease-standard"
          style={{ width: `${clamped}%` }}
        />
      ) : (
        <span className="absolute inset-y-0 left-0 w-[30%] animate-progress rounded-full bg-control-on motion-reduce:animate-none" />
      )}
    </div>
  )
}
