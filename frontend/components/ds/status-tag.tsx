import * as React from "react"

import { cn } from "@/lib/utils"

/** Tone trạng thái nghiệp vụ (DS 2.4). Ánh xạ nhãn → tone nằm ở từng file trạng thái. */
export type Tone = "success" | "warning" | "danger" | "info" | "neutral"

const TONE_CLASS: Record<Tone, { box: string; dot: string }> = {
  success: { box: "bg-success-subtlest text-fg", dot: "bg-indicator-success" },
  warning: {
    box: "bg-warning-subtlest text-fg-warning",
    dot: "bg-indicator-warning",
  },
  danger: { box: "bg-danger-bold text-fg-inverse", dot: "bg-indicator-danger" },
  info: { box: "bg-info-subtlest text-fg", dot: "bg-indicator-info" },
  neutral: {
    box: "bg-neutral-subtlest text-fg-subtle",
    dot: "bg-indicator-neutral",
  },
}

/**
 * Tag trạng thái (DS 7.6 bản v4, DS4-06): viên thuốc cao 26, chữ `type-footnote font-medium`, luôn
 * có chữ đi cùng màu.
 * - `success` nền tint, chấm Leaf. `warning` nền clay nhạt, chữ Clay. `info`, `neutral` nền Mist.
 * - `danger` là viên **Clay đặc, chữ trắng, không chấm** (mức nặng nhất phải nổi nhất).
 * - `look="outline"`: viền mảnh nền trắng mờ + chấm màu tone, cho nhãn lặp nhiều lần trong bảng
 *   ("Phát hiện bệnh" ở lịch sử) để cột không thành một dải Clay.
 * - `dot={false}` bỏ chấm (tag mức độ nguy hại).
 * - `icon`: icon Lucide 14 thay cho chấm (mũi tên xu hướng ở dashboard, Figma D1); cùng màu chữ.
 */
export function StatusTag({
  tone,
  look = "soft",
  dot,
  icon,
  children,
  className,
}: {
  tone: Tone
  look?: "soft" | "outline"
  dot?: boolean
  /** Icon thay cho chấm. */
  icon?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  const { box, dot: dotClass } = TONE_CLASS[tone]
  const showDot = !icon && (dot ?? (look === "outline" || tone !== "danger"))
  return (
    <span
      data-slot="status-tag"
      data-tone={tone}
      className={cn(
        "inline-flex h-6.5 max-w-full shrink-0 items-center gap-1.5 rounded-full px-2.5 type-footnote font-medium whitespace-nowrap [&_svg]:size-3.5 [&_svg]:shrink-0",
        look === "outline"
          ? "border border-line-subtle bg-white/60 text-fg"
          : box,
        className
      )}
    >
      {icon}
      {showDot && (
        <span
          aria-hidden
          className={cn("size-1.5 shrink-0 rounded-full", dotClass)}
        />
      )}
      <span className="truncate">{children}</span>
    </span>
  )
}

/**
 * Tag (DS 7.6): viên thuốc cao 26, padding 0 10, chữ `type-footnote font-medium`.
 * - `neutral`: nền `bg-neutral`, chữ `text-fg-subtle` (loại cây, nhãn phụ).
 * - `highlight`: nền `bg-highlight`, chữ `text-fg-on-accent` ("Đang phổ biến"). Tối đa 1 loại tag
 *   nổi bật trên mỗi màn. Không viết hoa toàn bộ.
 */
export function Tag({
  variant = "neutral",
  children,
  className,
}: {
  variant?: "neutral" | "highlight" | "plain"
  children: React.ReactNode
  className?: string
}) {
  return (
    <span
      data-slot="tag"
      className={cn(
        "inline-flex h-6.5 max-w-full shrink-0 items-center rounded-full px-2.5 type-footnote font-medium whitespace-nowrap",
        variant === "neutral" && "bg-brand-subtle text-fg",
        variant === "highlight" && "bg-highlight text-fg-on-accent",
        variant === "plain" && "gap-1.5 bg-white/85 text-fg [&_svg]:size-3.5",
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
      className={cn(
        "inline-block size-2 shrink-0 rounded-full",
        TONE_CLASS[tone].dot,
        className
      )}
    />
  )
}
