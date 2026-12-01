"use client"

import * as React from "react"
import { ArrowLeft } from "lucide-react"

import { useBackNavigation } from "@/lib/navigation-history"
import { cn } from "@/lib/utils"

import { IconButton } from "./icon-button"
import { UI_TEXT, useText } from "@/lib/i18n"

function HistoryBackButton({ fallback }: { fallback: string }) {
  const ui = useText(UI_TEXT)
  const goBack = useBackNavigation(fallback)
  return (
    <IconButton
      label={ui.BACK}
      variant="tertiary-gray"
      size="icon-lg"
      onClick={goBack}
    >
      <ArrowLeft aria-hidden />
    </IconButton>
  )
}

/**
 * Page header (DS 6.5 bản 2.1): cách thanh trên 32 (padding của khung), cách khối đầu tiên 24.
 * - Trái: nút quay lại 40 × 40 (Tertiary Gray, chỉ ở màn chi tiết), tiêu đề L1
 *   `type-page-title`, mô tả `type-body text-fg-subtle` (tuỳ chọn). Breadcrumb nằm ở thanh
 *   trên (prop `breadcrumb` của shell), không ở đây.
 * - Phải: nhóm hành động cách nhau 8, căn giữa theo chiều dọc với khối tiêu đề; tối đa 1
 *   Primary, ngoài cùng bên phải; nút cỡ L để cao bằng nút quay lại. **Màn chi tiết không đặt
 *   nút ở đây** (DS2-24). Mobile: nhóm hành động xuống dòng dưới tiêu đề.
 * App đóng gói không có nút Back của trình duyệt nên luôn có nút quay lại ở màn chi tiết.
 */
export function PageHeader({
  title,
  description,
  backHref,
  backBehavior = "link",
  actions,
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
  className?: string
}) {
  const ui = useText(UI_TEXT)
  if (!title && !backHref && !actions) return null

  let back: React.ReactNode = null
  if (backHref && backBehavior === "history") {
    back = <HistoryBackButton fallback={backHref} />
  } else if (backHref) {
    back = (
      <IconButton
        label={ui.BACK}
        variant="tertiary-gray"
        size="icon-lg"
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
        "mb-4 flex flex-col gap-4 md:mb-6 md:flex-row md:items-center md:justify-between",
        className
      )}
    >
      <div className="flex min-w-0 items-start gap-4">
        {back && <div className="shrink-0">{back}</div>}
        <div className="grid min-w-0 gap-1">
          {title && (
            <h1 className="m-0 min-w-0 type-page-title break-words text-fg">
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
      {actions && (
        <div className="flex flex-wrap items-center gap-2 md:shrink-0 md:justify-end">
          {actions}
        </div>
      )}
    </header>
  )
}
