"use client"

import * as React from "react"

import { Skeleton } from "@/components/ui/skeleton"
import { UI_TEXT, useText } from "@/lib/i18n"
import { cn } from "@/lib/utils"

/**
 * Phần dùng chung của bảng và danh sách thẻ ở S1, S4, S6 (design_system/screens/catalog.md
 * "Bảng ở mọi màn", DS 7.10; v4 Figma D3, D5, D6, MA2 → MA4). S1, S4 dùng bảng từ 1024, S6 từ
 * 768: bảng nằm sát mép trong thẻ bo 28, hàng tiêu đề cột trong suốt. Dưới mốc đó, mỗi mục là một
 * thẻ sáng riêng trên nền trang.
 */

/** Thẻ chứa bảng (v4 D3, D5, D6): thẻ sáng bo 28, không padding, bảng sát mép. */
export const TABLE_CARD_CLASS =
  "min-w-0 gap-0 overflow-hidden rounded-2xl p-0 md:p-0"

/** Hàng tiêu đề cột trong suốt (v4 D3, D5, D6, D8: không còn dải nền chìm). */
export const TABLE_HEAD_CLASS = "bg-transparent"

/**
 * Liên kết ở tên (cột đầu) phủ cả dòng bằng `::after` (dòng hoặc mục cha `relative`): cả dòng
 * bấm được, trình đọc màn hình chỉ đọc tên. Nút thao tác đặt trên lớp này (`relative z-10`).
 */
export const STRETCHED_LINK =
  "outline-none after:absolute after:inset-0 after:content-['']"

/** Dòng bảng có liên kết phủ: focus bàn phím tô cả dòng (viền trong 2px `border-focus`). */
export const LINK_ROW_CLASS =
  "relative has-[a:focus-visible]:bg-item-hover has-[a:focus-visible]:shadow-[inset_0_0_0_2px_var(--border-focus)]"

/**
 * Hàng công cụ trong thẻ bảng (v4 D6): padding 16 dọc, ngang theo padding thẻ (24) để thẳng mép
 * chữ của bảng.
 */
export const TOOLBAR_CLASS = "px-(--space-card) py-4"

/**
 * Thanh lọc nổi trên nền trang (v4 D3): tấm kính bo 28, padding 12, các ô cách nhau 12. Đặt cùng
 * `data-on="canvas"` để ô tìm, chip có nền trắng.
 */
export const FILTER_BAR_CLASS =
  "glass flex min-w-0 flex-wrap items-center gap-3 rounded-2xl p-3"

/**
 * Một mục của danh sách thẻ (v4 MA2 → MA4): thẻ sáng như `Card` (bo 24, viền trắng mảnh, bóng
 * nhẹ), padding 20; hover `bg-surface-subtle`; focus bàn phím tô viền cả thẻ.
 */
export const LIST_ITEM_CLASS = cn(
  "relative flex min-w-0 items-start gap-3 rounded-xl border border-line-card bg-surface p-5 shadow-card",
  "transition-colors duration-[var(--dur-fast)] ease-standard hover:bg-surface-subtle",
  "has-[a:focus-visible]:ring-focus-brand"
)

/**
 * Danh sách thẻ nằm thẳng trên nền trang, các thẻ cách nhau 12. Hiện dưới 768 (`until="md"`),
 * hoặc dưới 1024 (`until="lg"`) cho bảng nhiều cột không vừa ở tablet (S1, S4).
 */
export function CardList({
  until = "md",
  busy,
  children,
}: {
  until?: "md" | "lg"
  busy?: boolean
  children: React.ReactNode
}) {
  return (
    <ul
      aria-busy={busy}
      className={cn(
        "m-0 grid list-none grid-cols-1 gap-3 p-0",
        until === "md" ? "md:hidden" : "lg:hidden"
      )}
    >
      {children}
    </ul>
  )
}

/** Khung chờ của danh sách thẻ (dưới mốc có bảng): `rows` thẻ, có ô ảnh khi `media`. */
export function CardListSkeleton({
  until = "md",
  rows = 4,
  media = false,
}: {
  until?: "md" | "lg"
  rows?: number
  media?: boolean
}) {
  const ui = useText(UI_TEXT)
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "grid grid-cols-1 gap-3",
        until === "md" ? "md:hidden" : "lg:hidden"
      )}
    >
      <span className="sr-only">{ui.LOADING}</span>
      {Array.from({ length: rows }, (_, i) => (
        <div
          key={i}
          aria-hidden
          className="flex gap-3 rounded-xl border border-line-card bg-surface p-5"
        >
          {media && <Skeleton className="size-12 shrink-0 rounded-md" />}
          <div className="grid flex-1 content-start gap-2">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3.5 w-1/3" />
            <Skeleton className="h-6 w-24 rounded-full" />
          </div>
          <Skeleton className="size-11 shrink-0 rounded-full" />
        </div>
      ))}
    </div>
  )
}

/** Hàng dưới bảng (phân trang, ghi chú): padding 16 dọc, ngang theo padding thẻ, viền trên. */
export function CardBodyFooter({ children }: { children: React.ReactNode }) {
  return (
    <div className="border-t border-line-subtlest px-(--space-card) py-4">
      {children}
    </div>
  )
}

/**
 * Khung chờ của bảng (DS 7.15, DS 7.10): hàng tiêu đề 44, rồi `rows` dòng: `text` 48 (chỉ chữ),
 * `meta` 56 (tên + dòng meta), `media` 72 (có ảnh 48). Chỉ hiện từ mốc có bảng (`tableFrom`);
 * dưới mốc đó dùng `CardListSkeleton`.
 */
export function RowsSkeleton({
  rows = 6,
  variant = "text",
  tableFrom = "lg",
}: {
  rows?: number
  variant?: "text" | "meta" | "media"
  tableFrom?: "md" | "lg"
}) {
  const ui = useText(UI_TEXT)
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("hidden", tableFrom === "md" ? "md:block" : "lg:block")}
    >
      <span className="sr-only">{ui.LOADING}</span>
      <div aria-hidden className="h-11" />
      <div aria-hidden>
        {Array.from({ length: rows }, (_, i) => (
          <div
            key={i}
            className={cn(
              "flex items-center gap-4 border-t border-line-subtlest px-(--space-card)",
              variant === "media"
                ? "h-18"
                : variant === "meta"
                  ? "h-14"
                  : "h-12"
            )}
          >
            {variant === "media" && (
              <Skeleton className="size-12 shrink-0 rounded-md" />
            )}
            <div className="grid w-1/4 gap-1.5">
              <Skeleton className="h-4" />
              {variant === "meta" && <Skeleton className="h-3.5 w-1/2" />}
            </div>
            <Skeleton className="h-4 w-1/6" />
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="ml-auto h-4 w-1/6" />
          </div>
        ))}
      </div>
    </div>
  )
}
