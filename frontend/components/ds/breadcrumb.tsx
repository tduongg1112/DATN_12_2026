import * as React from "react"
import Link from "next/link"
import { ChevronRight } from "lucide-react"

import { cn } from "@/lib/utils"

export interface BreadcrumbItem {
  label: string
  /** Bỏ trống ở mục hiện tại (mục cuối). */
  href?: string
}

/**
 * Breadcrumb (DS 7.18), đặt trong page header ở khu quản trị và trang chi tiết (DS 6.5):
 * `type-footnote`; mục trước là link `text-fg-subtlest`, hover `text-fg`; mục hiện tại
 * `text-fg`; ngăn cách bằng `ChevronRight` 12. `label` là tên vùng cho trình đọc màn hình,
 * nơi dùng truyền đúng câu đã duyệt.
 */
export function Breadcrumb({
  items,
  label,
  className,
}: {
  items: BreadcrumbItem[]
  label: string
  className?: string
}) {
  return (
    <nav aria-label={label} className={className}>
      <ol className="m-0 flex list-none flex-wrap items-center gap-1 p-0 type-footnote">
        {items.map((item, index) => {
          const last = index === items.length - 1
          return (
            <li key={`${item.label}-${index}`} className="inline-flex min-w-0 items-center gap-1">
              {item.href && !last ? (
                <Link
                  href={item.href}
                  className="truncate rounded-xs text-fg-subtlest outline-none transition-colors duration-[var(--dur-fast)] ease-standard hover:text-fg focus-visible:ring-focus-brand"
                >
                  {item.label}
                </Link>
              ) : (
                <span aria-current={last ? "page" : undefined} className={cn("truncate", last ? "text-fg" : "text-fg-subtlest")}>
                  {item.label}
                </span>
              )}
              {!last && <ChevronRight aria-hidden className="size-3 shrink-0 text-icon-subtle" />}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
