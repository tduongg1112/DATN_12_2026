"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { isNavActive, type NavItem } from "@/lib/navigation"
import { cn } from "@/lib/utils"
import { UI_TEXT, useText } from "@/lib/i18n"

/**
 * Dock nổi ở đáy, **chỉ trên mobile** (< 768) (DS 6.2 bản v3, DS3-10): viên thuốc nền
 * `surface-inverse`, padding 8, cách đáy 12 + safe-area, không bóng. Mục nghỉ là nút tròn 44,
 * icon 20 `text-fg-inverse-subtle`. Mục đang chọn là viên thuốc nền accent (`bg-accent-bold`),
 * icon + **nhãn ngắn** `type-footnote font-semibold` màu `text-fg-on-accent`. Nội dung trang
 * chừa 88px ở đáy (khung trang lo phần này). Ở 360 px với nhãn dài nhất ("Chẩn đoán") dock rộng
 * khoảng 334, còn cách mép mỗi bên 13.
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
      className="fixed bottom-[calc(12px+env(safe-area-inset-bottom,0px))] left-1/2 z-[var(--z-dock)] flex max-w-[calc(100vw-16px)] -translate-x-1/2 gap-1 rounded-full bg-surface-inverse p-2 md:hidden"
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
              "flex h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-full text-fg-inverse-subtle outline-none",
              "transition-colors duration-[var(--dur-fast)] ease-standard hover:bg-surface-inverse-hover focus-visible:ring-focus-inverse",
              "aria-[current=page]:bg-accent-bold aria-[current=page]:px-4 aria-[current=page]:text-fg-on-accent"
            )}
          >
            <Icon aria-hidden className="size-5 shrink-0" />
            {active && (
              <span className="type-footnote font-semibold whitespace-nowrap">
                {item.shortLabel ?? item.label}
              </span>
            )}
          </Link>
        )
      })}
    </nav>
  )
}
