import { cn } from "@/lib/utils"

type SpinnerSize = 16 | 20 | 32 | 48

const SIZE_CLASS: Record<SpinnerSize, string> = {
  16: "size-4",
  20: "size-5",
  32: "size-8",
  48: "size-12",
}

/**
 * Spinner tròn (DS 7.15): vành nền olive-100, cung olive-600 dài 25%, nét bằng cỡ ÷ 8,
 * quay 0.8s/vòng. `tone="current"` cho nút đang xử lý: theo màu chữ, vành 25%.
 * Giảm chuyển động thì đứng yên. Chỉ là hình: nơi dùng tự đặt `aria-busy` hoặc nhãn.
 */
export function Spinner({
  size = 32,
  tone = "brand",
  className,
}: {
  size?: SpinnerSize
  tone?: "brand" | "current"
  className?: string
}) {
  return (
    <svg
      data-slot="spinner"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden
      className={cn(
        "shrink-0 animate-spinner motion-reduce:animate-none",
        SIZE_CLASS[size],
        className
      )}
    >
      <circle
        cx="8"
        cy="8"
        r="7"
        strokeWidth="2"
        className={tone === "brand" ? "stroke-brand-subtle" : "stroke-current opacity-25"}
      />
      <circle
        cx="8"
        cy="8"
        r="7"
        strokeWidth="2"
        strokeLinecap="round"
        pathLength={100}
        strokeDasharray="25 100"
        className={tone === "brand" ? "stroke-indicator-success" : "stroke-current"}
      />
    </svg>
  )
}
