import * as React from "react"

import { Card as UiCard } from "@/components/ui/card"
import { cn } from "@/lib/utils"

/**
 * **Wrapper tạm** (docs/ui_v2_migration.md mục 5). DS v2 bỏ `seam` và `notch` của bản
 * homai; `Card` ở đây vẽ theo `ui/card` (DS 7.8). Code mới import `@/components/ui/card`.
 * Xoá ở U3.
 */

type CardVariant = "default" | "muted" | "inverse" | "accent" | "pill"

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Kiểu cũ; DS v2 chỉ còn card trắng viền mảnh. Giữ để không gãy nơi dùng. */
  variant?: CardVariant
  /** Bỏ qua: DS v2 không còn vết lõm. */
  notch?: boolean
}

const VARIANT_CLASS: Record<CardVariant, string | undefined> = {
  default: undefined,
  muted: "bg-surface-subtle",
  inverse: "border-transparent bg-surface-inverse text-fg-inverse",
  accent: "border-transparent bg-highlight",
  pill: "rounded-full",
}

/**
 * Card cũ mặc định là khối chặn (`display: block` + nơi dùng tự thêm `grid`, `flex`), nên
 * bỏ `flex flex-col gap-4` của `ui/card` để không đổi bố cục bên trong.
 */
export function Card({
  variant = "default",
  notch,
  className,
  ...props
}: CardProps) {
  void notch // DS v2 không còn vết lõm; nhận prop để không lọt xuống thẻ div.
  return (
    <UiCard
      className={cn("block flex-row gap-0", VARIANT_CLASS[variant], className)}
      {...props}
    />
  )
}

/** Giữ để không gãy kiểu dữ liệu của nơi dùng; DS v2 không còn seam. */
export type SeamBackground = "page" | "hero" | "detail"

interface CardStackProps {
  children: React.ReactNode
  /** Bỏ qua: DS v2 không còn seam phải "khoét" theo nền. */
  background?: SeamBackground
  /** Bỏ qua. */
  notch?: boolean
  className?: string
}

/** Cụm card xếp dọc, cách nhau 16 (≥ 1024: 24) theo DS 6.4. */
export function CardStack({ children, className }: CardStackProps) {
  return <div className={cn("grid gap-4 lg:gap-6", className)}>{children}</div>
}
