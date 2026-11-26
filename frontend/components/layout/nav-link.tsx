"use client"

import Link from "next/link"
import type { LucideIcon } from "lucide-react"

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

/**
 * Mục điều hướng trên nền tối của sidebar (DS2-02, quy cách ở docs/ui_v2_migration.md 1.3):
 * cao 40, bo 8, icon 20 + chữ `type-body font-medium`. Nghỉ `text-fg-inverse-subtle`; hover
 * nền `surface-inverse-hover`; đang chọn nền `surface-inverse-hover`, chữ `text-fg-inverse`,
 * icon olive-400 (`text-highlight`); focus `ring-focus-inverse`.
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
        "group/nav relative flex h-10 min-w-0 items-center gap-3 rounded-md px-2.5 type-body font-medium text-fg-inverse-subtle outline-none",
        "transition-colors duration-[var(--dur-fast)] ease-standard hover:bg-surface-inverse-hover focus-visible:ring-focus-inverse",
        "aria-[current=page]:bg-surface-inverse-hover aria-[current=page]:text-fg-inverse"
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

/** Lớp cho icon button đặt trên nền tối (thanh trên mobile). */
export const INVERSE_ICON_BUTTON =
  "text-icon-inverse hover:bg-surface-inverse-hover active:bg-surface-inverse-hover focus-visible:ring-focus-inverse"
