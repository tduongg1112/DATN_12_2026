"use client"

import * as React from "react"
import { ArrowLeft } from "lucide-react"

import { useBackNavigation } from "@/lib/navigation-history"
import { cn } from "@/lib/utils"

import { IconButton } from "./icon-button"

const BACK_LABEL = "Quay lại"

function HistoryBackButton({ fallback }: { fallback: string }) {
  const goBack = useBackNavigation(fallback)
  return (
    <IconButton label={BACK_LABEL} variant="tertiary-gray" onClick={goBack}>
      <ArrowLeft aria-hidden />
    </IconButton>
  )
}

/**
 * Page header (DS 6.5), cách khối đầu tiên 24.
 * - Trái: nút quay lại (icon button M Tertiary Gray, chỉ ở màn chi tiết), breadcrumb
 *   `type-footnote`, tiêu đề `type-h3`, mô tả `type-body text-fg-subtle` (tuỳ chọn).
 * - Phải: nhóm hành động cách nhau 8, căn đáy với tiêu đề; tối đa 1 Primary, ngoài cùng
 *   bên phải. Mobile: nhóm hành động xuống dòng dưới tiêu đề.
 * App đóng gói không có nút Back của trình duyệt nên luôn có nút quay lại ở màn chi tiết.
 */
export function PageHeader({
  title,
  description,
  breadcrumb,
  backHref,
  backBehavior = "link",
  actions,
  className,
}: {
  title?: React.ReactNode
  description?: React.ReactNode
  breadcrumb?: React.ReactNode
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
  if (!title && !backHref && !actions && !breadcrumb) return null

  let back: React.ReactNode = null
  if (backHref && backBehavior === "history") {
    back = <HistoryBackButton fallback={backHref} />
  } else if (backHref) {
    back = (
      <IconButton label={BACK_LABEL} variant="tertiary-gray" href={backHref}>
        <ArrowLeft aria-hidden />
      </IconButton>
    )
  }

  return (
    <header
      data-slot="page-header"
      className={cn(
        "mb-4 flex flex-col gap-4 md:mb-6 md:flex-row md:items-end md:justify-between",
        className
      )}
    >
      <div className="flex min-w-0 items-start gap-3">
        {back && <div className="shrink-0 md:pt-0.5">{back}</div>}
        <div className="grid min-w-0 gap-1">
          {breadcrumb && (
            <div className="type-footnote text-fg-subtlest">{breadcrumb}</div>
          )}
          {title && (
            <h1 className="m-0 min-w-0 type-h3 break-words text-fg">{title}</h1>
          )}
          {description && (
            <p className="m-0 max-w-[72ch] type-body text-fg-subtle">{description}</p>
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
