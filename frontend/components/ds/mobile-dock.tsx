"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { isNavActive, type NavItem } from "@/lib/navigation"
import { cn } from "@/lib/utils"
import { UI_TEXT, useText } from "@/lib/i18n"

/**
 * Dock nổi ở đáy, **chỉ trên mobile** (< 768) (DS 6.2 [HOM]; số đo theo bộ mobile `05` mục Dock,
 * DS2-33): viên thuốc nền `surface-inverse`, padding 5, cách đáy 12 + safe-area, không bóng (tự
 * nó đã tương phản đủ). Nút tròn 54 nền `surface-inverse-hover`, cách nhau 4, icon 20
 * `icon-inverse`; nút đang chọn nền trắng, icon `icon-default`. Nội dung trang chừa 88px ở đáy
 * (khung trang lo phần này).
 */
export function MobileDock({
  items,
  label,
}: {
  items: NavItem[]
  /** Tên vùng điều hướng cho trình đọc màn hình. */
  label?: string
}) {
  const ui = useText(UI_TEXT)
  const pathname = usePathname()
  return (
    <nav
      aria-label={label ?? ui.MAIN_NAV}
      className="fixed bottom-[calc(12px+env(safe-area-inset-bottom,0px))] left-1/2 z-[var(--z-dock)] flex -translate-x-1/2 gap-1 rounded-full bg-surface-inverse p-1.25 md:hidden"
    >
      {items.map((item) => {
        const active = isNavActive(item, pathname)
        const Icon = item.icon
        return (
          <Link
            key={item.href + item.label}
            href={item.href}
            aria-label={item.label}
            aria-current={active ? "page" : undefined}
            className={cn(
              "grid size-(--size-m-dock-btn) place-items-center rounded-full bg-surface-inverse-hover text-icon-inverse outline-none",
              "transition-colors duration-[var(--dur-fast)] ease-standard focus-visible:ring-focus-inverse",
              "aria-[current=page]:bg-surface aria-[current=page]:text-icon"
            )}
          >
            <Icon aria-hidden className="size-5" />
          </Link>
        )
      })}
    </nav>
  )
}
