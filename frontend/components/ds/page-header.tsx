"use client"

import * as React from "react"
import { ArrowLeft } from "lucide-react"

import { useBackNavigation } from "@/lib/navigation-history"
import { CANVAS_CONTROL_CLASS } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { IconButton } from "./icon-button"
import { UI_TEXT, useText } from "@/lib/i18n"

/**
 * Chỗ nối giữa khung trang và page header (DS3-05). Khung trang (`AppFrame`) đưa vào đây các
 * tiện ích của khung (đổi ngôn ngữ, chuông); mọi `PageHeader` nằm trong khung tự vẽ chúng ở bên
 * phải, kể cả page header do view tự vẽ. Page header có nội dung thì `register()` để khung biết
 * không cần vẽ hàng tiện ích dự phòng (trang không có tiêu đề, vd trang chủ).
 */
export interface PageHeaderSlot {
  utilities: React.ReactNode
  /** Báo có một page header đang hiện; trả về hàm huỷ. */
  register: () => () => void
}

export const PageHeaderSlotContext = React.createContext<PageHeaderSlot | null>(
  null
)

/** Nút quay lại (v4): tròn 44, nền trắng mờ, không viền, bóng thẻ. */
const BACK_BUTTON_CLASS = `size-11! text-icon ${CANVAS_CONTROL_CLASS}`

function HistoryBackButton({ fallback }: { fallback: string }) {
  const ui = useText(UI_TEXT)
  const goBack = useBackNavigation(fallback)
  return (
    <IconButton
      label={ui.BACK}
      variant="secondary-gray"
      className={BACK_BUTTON_CLASS}
      onClick={goBack}
    >
      <ArrowLeft aria-hidden />
    </IconButton>
  )
}

/**
 * Page header (DS 6.5, DS3-05, DS4-08): hàng đầu của vùng nội dung, nằm thẳng trên nền trang,
 * cách khối đầu tiên 24.
 * - Trái: nút quay lại tròn trắng 40 (chỉ ở màn chi tiết), tiêu đề L1 `type-page-title`, mô tả
 *   `type-body text-fg-subtle` (tuỳ chọn).
 * - Phải: nhóm hành động cách nhau 8, tối đa 1 Primary; rồi tới tiện ích của khung (đổi ngôn
 *   ngữ, chuông; chỉ hiện từ 768, lấy từ `PageHeaderSlotContext` vì không có thanh trên; prop
 *   `utilities` chỉ để trang dev vẽ mẫu). Dưới 768 nhóm hành động xuống dòng dưới tiêu đề (trừ
 *   khi `actionsInline`), tiện ích nằm trên thanh trên của mobile.
 * - Vùng bên phải và nút quay lại có `data-on="canvas"`: nút Secondary Gray và ô nhập trong đó
 *   dùng nền trắng để tách khỏi nền trang.
 * Màn chi tiết: nút nào được đặt ở đây theo DS3-07 (`design_system/screens/<feature>.md`).
 * App đóng gói không có nút Back của trình duyệt nên luôn có nút quay lại ở màn chi tiết.
 */
export function PageHeader({
  title,
  description,
  backHref,
  backBehavior = "link",
  actions,
  actionsInline = false,
  utilities: utilitiesProp,
  className,
}: {
  title?: React.ReactNode
  description?: React.ReactNode
  /** Đường quay lại. */
  backHref?: string
  /**
   * "link" (mặc định): luôn về `backHref`. "history": về trang trước trong app (giữ bộ lọc
   * của trang trước); mở thẳng bằng đường dẫn thì về `backHref`.
   */
  backBehavior?: "link" | "history"
  actions?: React.ReactNode
  /** Dưới 768 giữ nhóm hành động cùng hàng với tiêu đề (một nút nhỏ, vd "Chọn" ở lịch sử, Figma M4). */
  actionsInline?: boolean
  /** Ghi đè tiện ích của khung (mặc định lấy từ `PageHeaderSlotContext`), chỉ hiện từ 768. */
  utilities?: React.ReactNode
  className?: string
}) {
  const ui = useText(UI_TEXT)
  const slot = React.useContext(PageHeaderSlotContext)
  const utilities = utilitiesProp ?? slot?.utilities
  const hasContent = Boolean(title || backHref || actions)
  const register = slot?.register
  // Chạy trước khi vẽ để hàng tiện ích dự phòng của khung không kịp hiện rồi biến mất.
  React.useLayoutEffect(() => {
    if (!hasContent || !register) return
    return register()
  }, [hasContent, register])
  if (!hasContent) return null

  let back: React.ReactNode = null
  if (backHref && backBehavior === "history") {
    back = <HistoryBackButton fallback={backHref} />
  } else if (backHref) {
    back = (
      <IconButton
        label={ui.BACK}
        variant="secondary-gray"
        className={BACK_BUTTON_CLASS}
        href={backHref}
      >
        <ArrowLeft aria-hidden />
      </IconButton>
    )
  }

  return (
    <header
      data-slot="page-header"
      className={cn(
        "mb-5 flex gap-3 md:mb-6 md:min-h-11 md:flex-row md:items-center md:justify-between md:gap-4",
        actionsInline ? "flex-row items-start justify-between" : "flex-col",
        className
      )}
    >
      <div className="flex min-w-0 items-center gap-3.5">
        {back && (
          <div data-on="canvas" className="shrink-0">
            {back}
          </div>
        )}
        <div className="grid min-w-0 gap-1">
          {title && (
            <h1 className="m-0 min-w-0 type-page-title [overflow-wrap:anywhere] text-fg-strong">
              {title}
            </h1>
          )}
          {description && (
            <p className="m-0 max-w-[72ch] type-body text-fg-subtle">
              {description}
            </p>
          )}
        </div>
      </div>
      {(actions || utilities) && (
        <div
          data-on="canvas"
          className={cn(
            "flex flex-wrap items-center gap-2.5 md:shrink-0 md:justify-end",
            actionsInline && "shrink-0",
            !actions && "max-md:hidden"
          )}
        >
          {actions}
          {utilities && (
            <div className="hidden items-center gap-2.5 md:flex">
              {utilities}
            </div>
          )}
        </div>
      )}
    </header>
  )
}
