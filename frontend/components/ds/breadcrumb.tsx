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
 * Breadcrumb (DS 7.18 bản 2.1), đặt ở thanh trên vùng nội dung (DS 6.5, qua prop `breadcrumb`
 * của shell): `type-body`; mục trước là link `text-fg-subtlest`, hover `text-fg`; mục hiện tại
 * `text-fg font-medium`; ngăn cách bằng `ChevronRight` 16 `icon-subtle`. `label` là tên vùng
 * cho trình đọc màn hình, nơi dùng truyền đúng câu đã duyệt (thanh trên: `BREADCRUMB_LABEL`).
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
      <ol className="m-0 flex min-w-0 list-none items-center gap-2 p-0 type-body">
        {items.map((item, index) => {
          const last = index === items.length - 1
          return (
            <li key={`${item.label}-${index}`} className="inline-flex min-w-0 items-center gap-2">
              {item.href && !last ? (
                <Link
                  href={item.href}
                  className="truncate rounded-xs text-fg-subtlest outline-none transition-colors duration-[var(--dur-fast)] ease-standard hover:text-fg focus-visible:ring-focus-brand"
                >
                  {item.label}
                </Link>
              ) : (
                <span aria-current={last ? "page" : undefined} className={cn("truncate", last ? "font-medium text-fg" : "text-fg-subtlest")}>
                  {item.label}
                </span>
              )}
              {!last && <ChevronRight aria-hidden className="size-4 shrink-0 text-icon-subtle" />}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
