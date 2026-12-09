"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { PanelLeftClose, PanelLeftOpen } from "lucide-react"

import { LogoMark } from "@/components/ds/logo"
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

import { SidebarLink, sidebarRowClass } from "./nav-link"
import { UserMenu } from "./user-menu"
import { UI_TEXT, useText, type Localized } from "@/lib/i18n"

export type AppArea = "user" | "admin"

/** Nhóm mục theo khu, mỗi bản ngôn ngữ một cấu hình (P4 song ngữ). */
export const NAV_GROUPS: Localized<Record<AppArea, NavGroup[]>> = {
  vi: { user: [{ items: USER_NAV.vi }], admin: ADMIN_NAV.vi },
  en: { user: [{ items: USER_NAV.en }], admin: ADMIN_NAV.en },
}

/** Đầu sidebar: ô logo tròn + tên sản phẩm; khu quản trị thêm dòng "Quản trị" dưới tên. */
function Brand({ area, collapsed }: { area: AppArea; collapsed: boolean }) {
  const ui = useText(UI_TEXT)
  return (
    <div
      className={cn(
        "flex h-18 shrink-0 items-center gap-2.5",
        collapsed ? "justify-center px-0" : "px-5"
      )}
    >
      <LogoMark />
      {!collapsed && (
        <span className="grid min-w-0">
          <span className="truncate type-subsection text-fg-strong">
            {PRODUCT_NAME}
          </span>
          {area === "admin" && (
            <span className="truncate type-footnote font-semibold text-fg-brand">
              {ui.SIDEBAR.ADMIN_TAG}
            </span>
          )}
        </span>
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
      className="grid content-start justify-items-stretch gap-1"
    >
      {navGroups[area].map((group, index) => (
        <div
          key={group.label ?? index}
          role={group.label ? "group" : undefined}
          aria-label={group.label}
          className="grid gap-1"
        >
          {group.label &&
            (collapsed ? (
              <div
                aria-hidden
                className="mx-2 my-2 h-px bg-line-subtlest"
              />
            ) : (
              <p
                aria-hidden
                className="m-0 px-3.5 pt-4 pb-1 type-footnote font-semibold text-fg-subtlest"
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

/** Lối chuyển khu ở cuối sidebar, chỉ ADMIN (OQ-22). */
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
 * Sidebar trái của v3 (DS 6.4, DS3-05; thay sidebar nền tối của DS2-02): tấm trắng **nổi** trên
 * nền trang, cách mép 16, bo như card (28; khu quản trị 20), dính và cao hết màn. Rộng 248 khi
 * mở, 72 khi thu (DS3-06 giữ nút thu/mở). Từ trên xuống: logo, điều hướng, lối chuyển khu
 * (ADMIN), nút thu/mở, rồi **menu tài khoản ở đáy** (thay cho thanh trên 64 của bản 2.1). Chỉ
 * hiện từ 768; dưới 768 dùng thanh trên + dock.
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
  // Cột giữ chỗ kéo hết chiều cao trang; tấm trắng bên trong mới dính (`sticky top-0 h-dvh`).
  return (
    <aside
      data-collapsed={collapsed || undefined}
      className={cn(
        "relative z-[var(--z-topnav)] hidden shrink-0 self-stretch md:block",
        "transition-[width] duration-[var(--dur-base)] ease-standard",
        collapsed
          ? "w-[calc(var(--size-sidemenu-collapsed)+var(--size-shell-gap))]"
          : "w-[calc(var(--size-sidemenu)+var(--size-shell-gap))]"
      )}
    >
      <div className="sticky top-0 h-dvh py-(--size-shell-gap) pl-(--size-shell-gap)">
        <div className="flex h-full flex-col overflow-hidden rounded-xl border border-line-card bg-surface">
          <Brand area={area} collapsed={collapsed} />
          <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-3.5 py-2">
            <NavGroups area={area} collapsed={collapsed} />
          </div>
          <div className="grid gap-1 px-3.5 pt-2 pb-3.5">
            <AreaSwitchLink area={area} collapsed={collapsed} />
            <Tooltip disabled={!collapsed}>
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    aria-label={toggleLabel}
                    aria-expanded={!collapsed}
                    onClick={onToggle}
                    className={sidebarRowClass(collapsed)}
                  />
                }
              >
                <ToggleIcon aria-hidden className="size-5 shrink-0" />
                {!collapsed && <span className="truncate">{toggleLabel}</span>}
              </TooltipTrigger>
              <TooltipContent side="right">{toggleLabel}</TooltipContent>
            </Tooltip>
            <div aria-hidden className="mx-2 my-1 h-px bg-line-subtlest" />
            <UserMenu placement="sidebar" collapsed={collapsed} />
          </div>
        </div>
      </div>
    </aside>
  )
}
