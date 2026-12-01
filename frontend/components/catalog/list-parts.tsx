"use client"

import * as React from "react"

import { Skeleton } from "@/components/ui/skeleton"
import { UI_TEXT, useText } from "@/lib/i18n"
import { cn } from "@/lib/utils"

/**
 * Phần dùng chung của bảng và danh sách thẻ ở S1, S4, S6 (design_system/screens/catalog.md
 * "Bảng ở mọi màn", DS 7.10). S1, S4 dùng bảng từ 1024, S6 từ 768.
 */

/**
 * Liên kết ở tên (cột đầu) phủ cả dòng bằng `::after` (dòng hoặc mục cha `relative`): cả dòng
 * bấm được, trình đọc màn hình chỉ đọc tên. Nút thao tác đặt trên lớp này (`relative z-10`).
 */
export const STRETCHED_LINK =
  "outline-none after:absolute after:inset-0 after:content-['']"

/** Dòng bảng có liên kết phủ: focus bàn phím tô cả dòng (viền trong 2px `border-focus`). */
export const LINK_ROW_CLASS =
  "relative has-[a:focus-visible]:bg-item-hover has-[a:focus-visible]:shadow-[inset_0_0_0_2px_var(--border-focus)]"

/** Hàng công cụ trong card bảng: padding 20 24 (review v2.1 mục 5.7), mobile 16. */
export const TOOLBAR_CLASS = "p-4 md:px-6 md:py-5"

/**
 * Mục của danh sách thẻ (DS 7.10 "Danh sách"): padding 16 0, hover `bg-item-hover` bo 8, lề
 * âm để không lệch hàng; các mục cách nhau đường 1px (đặt ở `ul`).
 */
export const LIST_ITEM_CLASS = cn(
  "relative -mx-2 flex items-start gap-3 rounded-md px-2 py-4",
  "transition-colors duration-[var(--dur-fast)] ease-standard hover:bg-item-hover",
  "has-[a:focus-visible]:ring-focus-brand"
)

/**
 * Danh sách thẻ, mục cách nhau đường `border-line-subtlest`. Hiện dưới 768 (`until="md"`), hoặc
 * dưới 1024 (`until="lg"`) cho bảng nhiều cột không vừa ở tablet (S1, S4).
 */
export function CardList({
  until = "md",
  children,
}: {
  until?: "md" | "lg"
  children: React.ReactNode
}) {
  return (
    <ul
      className={cn(
        "m-0 grid list-none p-0 px-4 md:px-6 [&>li+li]:border-t [&>li+li]:border-line-subtlest",
        until === "md" ? "md:hidden" : "lg:hidden"
      )}
    >
      {children}
    </ul>
  )
}

/**
 * Phần dưới toolbar của card bảng: viền trên, bo hai góc dưới theo card (hover của dòng cuối
 * không tràn góc).
 */
export function CardBody({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "min-w-0 overflow-hidden rounded-b-xl border-t border-line-subtlest",
        className
      )}
    >
      {children}
    </div>
  )
}

/** Hàng dưới bảng (phân trang, ghi chú): padding 12 24, viền trên. */
export function CardBodyFooter({ children }: { children: React.ReactNode }) {
  return (
    <div className="border-t border-line-subtlest px-4 py-3 md:px-6">
      {children}
    </div>
  )
}

/**
 * Khung chờ của bảng / danh sách (DS 7.15, DS 7.10 bản 2.1): hàng tiêu đề 48 từ mốc có bảng
 * (`tableFrom`), rồi `rows` dòng. Cao dòng từ 768: `text` 52 (chỉ chữ), `meta` 64 (tên + dòng
 * meta), `media` 72 (có ảnh 48). Dưới 768 là mục danh sách thẻ cao 80.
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
    <div role="status" aria-live="polite">
      <span className="sr-only">{ui.LOADING}</span>
      <div
        aria-hidden
        className={cn(
          "hidden h-12 bg-surface-sunken",
          tableFrom === "md" ? "md:block" : "lg:block"
        )}
      />
      <div aria-hidden>
        {Array.from({ length: rows }, (_, i) => (
          <div
            key={i}
            className={cn(
              "flex h-20 items-center gap-4 border-line-subtlest px-4 not-first:border-t md:px-6",
              tableFrom === "md" ? "md:first:border-t" : "lg:first:border-t",
              variant === "media"
                ? "md:h-18"
                : variant === "meta"
                  ? "md:h-16"
                  : "md:h-13"
            )}
          >
            {variant === "media" && (
              <Skeleton className="size-14 shrink-0 rounded-md md:size-12" />
            )}
            <div className="grid w-2/5 gap-1.5 md:w-1/4">
              <Skeleton className="h-4" />
              {variant !== "text" && <Skeleton className="h-3.5 w-1/2" />}
            </div>
            <Skeleton className="ml-auto h-4 w-1/5 md:ml-0 md:w-1/6" />
            <Skeleton className="hidden h-6 w-20 rounded-full md:block" />
            <Skeleton className="hidden h-4 w-1/6 md:ml-auto md:block" />
          </div>
        ))}
      </div>
    </div>
  )
}
