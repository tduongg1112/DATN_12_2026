import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * **Wrapper tạm** (docs/ui_v2_migration.md mục 5): bảng quản trị nhận `thead`, `tbody` viết
 * tay, vẽ theo DS 7.10 bằng bộ chọn con (header 46 nền `surface-sunken`, dòng 48 viền trên
 * 1px, hover `bg-item-hover`, cuộn ngang trong khung). Code mới dùng `@/components/ui/table`.
 * Xoá ở U3.
 */
export function AdminTable({
  caption,
  children,
  className,
}: {
  /** Tên bảng cho trình đọc màn hình. */
  caption: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "w-full overflow-hidden rounded-xl border border-line-subtlest bg-surface",
        className
      )}
    >
      <div className="w-full overflow-x-auto">
        <table
          className={cn(
            "w-full border-collapse type-body text-fg",
            "[&_thead]:bg-surface-sunken [&_th]:h-[46px] [&_th]:px-4 [&_th]:text-left [&_th]:font-medium [&_th]:whitespace-nowrap [&_th]:text-fg-subtle",
            "[&_tbody_tr]:h-12 [&_tbody_tr]:border-t [&_tbody_tr]:border-line-subtlest [&_tbody_tr]:transition-colors [&_tbody_tr]:duration-[var(--dur-fast)] [&_tbody_tr]:ease-standard [&_tbody_tr:hover]:bg-item-hover",
            "[&_td]:px-4 [&_td]:py-2 [&_td]:align-middle [&_td]:tabular-nums"
          )}
        >
          <caption className="sr-only">{caption}</caption>
          {children}
        </table>
      </div>
    </div>
  )
}
