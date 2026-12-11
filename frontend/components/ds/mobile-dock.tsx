"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { isNavActive, type NavItem } from "@/lib/navigation"
import { cn } from "@/lib/utils"
import { UI_TEXT, useText } from "@/lib/i18n"

/**
 * Dock nổi ở đáy, **chỉ trên mobile** (< 768) (DS 6.2 bản v4, DS4-10): viên thuốc **kính mờ**,
 * padding 6, cách đáy 22 + safe-area, rộng hết trừ lề 20 (tối đa 420). Mục nghỉ là nút cao 48,
 * icon 20 màu Moss. Mục đang chọn là viên thuốc nền Moss, icon Sprout + **nhãn ngắn**
 * `type-body-sm font-medium` chữ trắng. Nội dung trang chừa 112px ở đáy (khung trang lo phần này).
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
      className="glass fixed bottom-[calc(22px+env(safe-area-inset-bottom,0px))] left-1/2 z-[var(--z-dock)] flex w-[calc(100vw-40px)] max-w-105 -translate-x-1/2 items-center justify-between gap-0.5 rounded-full p-1.5 shadow-overlay max-[25rem]:w-[calc(100vw-24px)] md:hidden"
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
              "group/dock flex h-12 min-w-12 shrink-0 items-center justify-center gap-2 rounded-full text-fg-subtle outline-none max-[25rem]:min-w-11 max-[25rem]:gap-1.5",
              "transition-colors duration-[var(--dur-fast)] ease-standard hover:bg-item-hover focus-visible:ring-focus-brand",
              "aria-[current=page]:bg-surface-inverse aria-[current=page]:px-4.5 aria-[current=page]:text-fg-inverse aria-[current=page]:hover:bg-surface-inverse-hover max-[25rem]:aria-[current=page]:px-3"
            )}
          >
            <Icon
              aria-hidden
              className="size-5 shrink-0 group-aria-[current=page]/dock:text-highlight"
            />
            {active && (
              <span className="type-body-sm font-medium whitespace-nowrap">
                {item.shortLabel ?? item.label}
              </span>
            )}
          </Link>
        )
      })}
    </nav>
  )
}
