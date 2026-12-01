"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { PanelLeftClose, PanelLeftOpen } from "lucide-react"

import { LogoMark } from "@/components/ds/logo"
import { Tag } from "@/components/ds/status-tag"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useAuth } from "@/lib/auth"
import { PRODUCT_NAME } from "@/lib/brand"
import {
  ADMIN_NAV,
  AREA_SWITCH,
  isNavActive,
  USER_NAV,
  type NavGroup,
} from "@/lib/navigation"
import { cn } from "@/lib/utils"

import { SidebarLink } from "./nav-link"
import { UI_TEXT, useText, type Localized } from "@/lib/i18n"

export type AppArea = "user" | "admin"

/** Nhóm mục theo khu, mỗi bản ngôn ngữ một cấu hình (P4 song ngữ). */
export const NAV_GROUPS: Localized<Record<AppArea, NavGroup[]>> = {
  vi: { user: [{ items: USER_NAV.vi }], admin: ADMIN_NAV.vi },
  en: { user: [{ items: USER_NAV.en }], admin: ADMIN_NAV.en },
}

/** Đầu sidebar: ô logo + tên sản phẩm; khu quản trị thêm tag "Quản trị". */
function Brand({ area, collapsed }: { area: AppArea; collapsed: boolean }) {
  const ui = useText(UI_TEXT)
  return (
    <div
      className={cn(
        // Cao 64, thẳng hàng với thanh trên vùng nội dung (`--size-topbar`, v2.1).
        "flex h-(--size-topbar) shrink-0 items-center gap-2",
        collapsed ? "justify-center px-0" : "px-4"
      )}
    >
      <LogoMark />
      {!collapsed && (
        <>
          <span className="min-w-0 truncate type-title text-fg-inverse">
            {PRODUCT_NAME}
          </span>
          {area === "admin" && (
            <Tag variant="highlight">{ui.SIDEBAR.ADMIN_TAG}</Tag>
          )}
        </>
      )}
      {collapsed && <span className="sr-only">{PRODUCT_NAME}</span>}
    </div>
  )
}

/** Các nhóm mục điều hướng; dùng chung cho sidebar và drawer trên mobile. */
export function NavGroups({
  area,
  collapsed,
}: {
  area: AppArea
  collapsed: boolean
}) {
  const ui = useText(UI_TEXT)
  const navGroups = useText(NAV_GROUPS)
  const pathname = usePathname()
  return (
    <nav
      aria-label={
        area === "user" ? ui.SIDEBAR.USER_NAV_LABEL : ui.SIDEBAR.ADMIN_NAV_LABEL
      }
      className="grid content-start gap-0.5"
    >
      {navGroups[area].map((group, index) => (
        <div
          key={group.label ?? index}
          role={group.label ? "group" : undefined}
          aria-label={group.label}
          className="grid gap-0.5"
        >
          {group.label &&
            (collapsed ? (
              <div
                aria-hidden
                className="mx-2.5 my-3 h-px bg-surface-inverse-hover"
              />
            ) : (
              <p
                aria-hidden
                className="m-0 px-2.5 pt-4 pb-1 type-footnote font-medium text-fg-inverse-subtle"
              >
                {group.label}
              </p>
            ))}
          {group.items.map((item) => (
            <SidebarLink
              key={item.href + item.label}
              href={item.href}
              label={item.label}
              icon={item.icon}
              active={isNavActive(item, pathname)}
              collapsed={collapsed}
            />
          ))}
        </div>
      ))}
    </nav>
  )
}

/**
 * Lối chuyển khu ở cuối sidebar, chỉ ADMIN (OQ-22). Thông báo và menu tài khoản nằm ở góc trên
 * phải vùng nội dung (Dương chốt 26/11), không nằm trong sidebar.
 */
export function AreaSwitchLink({
  area,
  collapsed,
}: {
  area: AppArea
  collapsed: boolean
}) {
  const { user } = useAuth()
  const areas = useText(AREA_SWITCH)
  // Trang dev (`/dev/shells/*`) dùng khung trang mà không đăng nhập: không có lối chuyển khu.
  if (user?.role !== "ADMIN") return null
  const areaSwitch = area === "user" ? areas.toAdmin : areas.toUser
  return (
    <SidebarLink
      href={areaSwitch.href}
      label={areaSwitch.label}
      icon={areaSwitch.icon}
      active={false}
      collapsed={collapsed}
    />
  )
}

/**
 * Sidebar trái (DS2-02, quy cách ở docs/ui_v2_migration.md 1.3): nền `surface-inverse`, dính,
 * cao hết màn. Rộng 240 khi mở, 64 khi thu. Gồm logo, điều hướng, lối chuyển khu (ADMIN) và nút
 * thu/mở. Chỉ hiện từ 768; dưới 768 dùng thanh trên + dock.
 */
export function AppSidebar({
  area,
  collapsed,
  onToggle,
}: {
  area: AppArea
  collapsed: boolean
  onToggle: () => void
}) {
  const ui = useText(UI_TEXT)
  const toggleLabel = collapsed ? ui.SIDEBAR.EXPAND : ui.SIDEBAR.COLLAPSE
  const ToggleIcon = collapsed ? PanelLeftOpen : PanelLeftClose
  // Cột sidebar kéo hết chiều cao trang (nền tối liền cả khi chụp cả trang); phần trong mới
  // dính `sticky top-0 h-dvh` (DS 6.5 bản 2.1, review v2.1 mục 3.8).
  return (
    <aside
      data-collapsed={collapsed || undefined}
      className={cn(
        "relative z-[var(--z-topnav)] hidden shrink-0 self-stretch bg-surface-inverse md:block",
        "transition-[width] duration-[var(--dur-base)] ease-standard",
        collapsed ? "w-(--size-sidemenu-collapsed)" : "w-(--size-sidemenu)"
      )}
    >
      <div className="sticky top-0 flex h-dvh flex-col">
        <Brand area={area} collapsed={collapsed} />
        <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-3 py-2">
          <NavGroups area={area} collapsed={collapsed} />
        </div>
        <div className="grid gap-0.5 px-3 pt-2 pb-3">
          <div
            aria-hidden
            className="mx-2.5 mb-2 h-px bg-surface-inverse-hover"
          />
          <AreaSwitchLink area={area} collapsed={collapsed} />
          <Tooltip disabled={!collapsed}>
            <TooltipTrigger
              render={
                <button
                  type="button"
                  aria-label={toggleLabel}
                  aria-expanded={!collapsed}
                  onClick={onToggle}
                  className={cn(
                    "flex h-10 min-w-0 cursor-pointer items-center gap-3 rounded-md px-2.5 type-body font-medium text-fg-inverse-subtle outline-none",
                    "transition-colors duration-[var(--dur-fast)] ease-standard hover:bg-surface-inverse-hover focus-visible:ring-focus-inverse"
                  )}
                />
              }
            >
              <ToggleIcon aria-hidden className="size-5 shrink-0" />
              {!collapsed && <span className="truncate">{toggleLabel}</span>}
            </TooltipTrigger>
            <TooltipContent side="right">{toggleLabel}</TooltipContent>
          </Tooltip>
        </div>
      </div>
    </aside>
  )
}
