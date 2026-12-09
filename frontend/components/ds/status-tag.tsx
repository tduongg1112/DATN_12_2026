import * as React from "react"

import { cn } from "@/lib/utils"

/** Tone trạng thái nghiệp vụ (DS 2.4). Ánh xạ nhãn → tone nằm ở từng file trạng thái. */
export type Tone = "success" | "warning" | "danger" | "info" | "neutral"

const TONE_CLASS: Record<Tone, { box: string; dot: string }> = {
  success: { box: "bg-success-subtlest text-fg-success", dot: "bg-indicator-success" },
  warning: { box: "bg-warning-subtlest text-fg-warning", dot: "bg-indicator-warning" },
  danger: { box: "bg-danger-subtlest text-fg-danger", dot: "bg-indicator-danger" },
  info: { box: "bg-info-subtlest text-fg-info", dot: "bg-indicator-info" },
  neutral: { box: "bg-neutral-subtlest text-fg-subtle", dot: "bg-indicator-neutral" },
}

/**
 * Status tag (DS 7.6 bản v3): viên thuốc cao 26, padding 0 10, chấm 6 + chữ `type-footnote
 * font-semibold`, nền bậc 100 theo tone. Luôn có chữ, không chỉ dùng màu.
 */
export function StatusTag({
  tone,
  children,
  className,
}: {
  tone: Tone
  children: React.ReactNode
  className?: string
}) {
  const { box, dot } = TONE_CLASS[tone]
  return (
    <span
      data-slot="status-tag"
      className={cn(
        "inline-flex h-6.5 max-w-full shrink-0 items-center gap-1.5 rounded-full px-2.5 type-footnote font-semibold whitespace-nowrap",
        box,
        className
      )}
    >
      <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", dot)} />
      <span className="truncate">{children}</span>
    </span>
  )
}

/**
 * Tag (DS 7.6 bản v3): viên thuốc cao 26, padding 0 10, chữ `type-footnote font-semibold`.
 * - `neutral`: nền `bg-neutral`, chữ `text-fg-subtle` (loại cây, nhãn phụ).
 * - `highlight`: nền `bg-highlight`, chữ `text-fg-on-accent` ("Đang phổ biến"). Tối đa 1 loại tag
 *   nổi bật trên mỗi màn. Không viết hoa toàn bộ.
 */
export function Tag({
  variant = "neutral",
  children,
  className,
}: {
  variant?: "neutral" | "highlight"
  children: React.ReactNode
  className?: string
}) {
  return (
    <span
      data-slot="tag"
      className={cn(
        "inline-flex h-6.5 max-w-full shrink-0 items-center rounded-full px-2.5 type-footnote font-semibold whitespace-nowrap",
        variant === "neutral" ? "bg-neutral text-fg-subtle" : "bg-highlight text-fg-on-accent",
        className
      )}
    >
      <span className="truncate">{children}</span>
    </span>
  )
}

/**
 * Badge đếm (DS 7.6): cao 16, tối thiểu 16, padding 0 4, bo full, nền
 * `bg-indicator-danger`, chữ trắng `type-badge`. Quá 99 thì "99+". Số 0 thì không hiện.
 * Chỉ để nhìn: nơi dùng đặt số chưa đọc vào `aria-label` của nút.
 */
export function CountBadge({
  count,
  className,
}: {
  count: number
  className?: string
}) {
  if (count <= 0) return null
  return (
    <span
      aria-hidden
      data-slot="count-badge"
      className={cn(
        "inline-grid h-4 min-w-4 place-items-center rounded-full bg-indicator-danger px-1 type-badge text-fg-inverse tabular-nums",
        className
      )}
    >
      {count > 99 ? "99+" : count}
    </span>
  )
}

/** Chấm 8 (DS 7.6): có cập nhật mới, không kèm số. */
export function Dot({
  tone = "info",
  className,
}: {
  tone?: Exclude<Tone, "neutral"> | "neutral"
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn("inline-block size-2 shrink-0 rounded-full", TONE_CLASS[tone].dot, className)}
    />
  )
}
