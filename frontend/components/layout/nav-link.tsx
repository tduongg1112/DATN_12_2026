"use client"

import Link from "next/link"
import type { LucideIcon } from "lucide-react"

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

/**
 * Lớp chung cho một hàng trong sidebar trắng của v3 (DS3-05): viên thuốc cao 44, icon 20 + chữ
 * `type-body font-semibold text-fg-subtle`; hover nền `bg-item-hover`, chữ `text-fg`; focus
 * `ring-focus-brand`. Thu gọn: ô tròn 44, chỉ icon.
 */
export function sidebarRowClass(collapsed: boolean) {
  return cn(
    "group/nav relative flex h-11 min-w-0 cursor-pointer items-center gap-3 rounded-full type-body font-semibold text-fg-subtle outline-none",
    "transition-colors duration-[var(--dur-fast)] ease-standard hover:bg-item-hover hover:text-fg focus-visible:ring-focus-brand",
    collapsed ? "w-11 justify-center px-0" : "px-3.5"
  )
}

/**
 * Mục điều hướng của sidebar (DS 6.4 bản v3, DS3-05). Đang chọn: viên thuốc nền
 * `surface-inverse`, chữ `text-fg-inverse`, icon màu accent (`text-highlight`).
 * Thu gọn: chỉ icon, tên vẫn đọc được bằng trình đọc màn hình và hiện trong tooltip bên phải.
 */
export function SidebarLink({
  href,
  label,
  icon: Icon,
  active,
  collapsed,
}: {
  href: string
  label: string
  icon: LucideIcon
  active: boolean
  collapsed: boolean
}) {
  const link = (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        sidebarRowClass(collapsed),
        "aria-[current=page]:bg-surface-inverse aria-[current=page]:text-fg-inverse aria-[current=page]:hover:bg-surface-inverse-hover"
      )}
    />
  )

  return (
    <Tooltip disabled={!collapsed}>
      <TooltipTrigger render={link}>
        <Icon
          aria-hidden
          className="size-5 shrink-0 group-aria-[current=page]/nav:text-highlight"
        />
        <span className={collapsed ? "sr-only" : "min-w-0 flex-1 truncate"}>{label}</span>
      </TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  )
}
