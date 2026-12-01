"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { Menu } from "lucide-react"

import { IconButton } from "@/components/ds/icon-button"
import { Logo } from "@/components/ds/logo"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { useAuth } from "@/lib/auth"
import { PRODUCT_NAME } from "@/lib/brand"
import { AREA_SWITCH } from "@/lib/navigation"

import { INVERSE_ICON_BUTTON } from "./nav-link"
import { NotificationButton } from "./notification-bell"
import { AreaSwitchLink, NavGroups, type AppArea } from "./sidebar"
import { UserMenu } from "./user-menu"
import { UI_TEXT, useText } from "@/lib/i18n"

/** ✎ Chữ Claude soạn, Dương duyệt 26/11 (docs/ui_v2_migration.md mục 6). */

/**
 * Thanh trên mobile (< 768, DS 6.2): cao 56, nền `surface-inverse`, gồm logo, chuông, avatar.
 * Khu quản trị có nút `Menu` mở sidebar dạng drawer trái (DS 6.3, DS2-02); khu người dùng
 * điều hướng bằng dock đáy. ADMIN ở khu người dùng có lối sang khu quản trị (OQ-22).
 */
export function MobileBar({
  area,
  unreadCount,
}: {
  area: AppArea
  unreadCount: number
}) {
  const ui = useText(UI_TEXT)
  const areas = useText(AREA_SWITCH)
  const { user } = useAuth()
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = React.useState(false)

  // Đổi trang thì đóng drawer.
  const [lastPath, setLastPath] = React.useState(pathname)
  if (pathname !== lastPath) {
    setLastPath(pathname)
    setMenuOpen(false)
  }

  return (
    <header className="sticky top-0 z-[var(--z-topnav)] flex h-[calc(56px+env(safe-area-inset-top,0px))] shrink-0 items-center gap-1 bg-surface-inverse px-2 pt-[env(safe-area-inset-top,0px)] md:hidden">
      {area === "admin" ? (
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <IconButton
            label={ui.OPEN_MENU}
            size="icon-lg"
            className={INVERSE_ICON_BUTTON}
            tooltipSide="bottom"
            onClick={() => setMenuOpen(true)}
          >
            <Menu aria-hidden />
          </IconButton>
          <SheetContent
            side="left"
            className="gap-0 bg-surface-inverse p-0"
            showCloseButton={false}
          >
            <SheetTitle className="sr-only">{PRODUCT_NAME}</SheetTitle>
            <div className="flex h-14 shrink-0 items-center px-4">
              <Logo inverse />
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-3 py-2">
              <NavGroups area={area} collapsed={false} />
            </div>
            <div className="px-3 pt-2 pb-[calc(12px+env(safe-area-inset-bottom,0px))]">
              <AreaSwitchLink area={area} collapsed={false} />
            </div>
          </SheetContent>
        </Sheet>
      ) : (
        <span className="w-2" />
      )}
      <Logo inverse className="min-w-0 flex-1" />
      {user && <NotificationButton count={unreadCount} tone="inverse" />}
      {user?.role === "ADMIN" && area === "user" && (
        <IconButton
          label={areas.toAdmin.label}
          href={areas.toAdmin.href}
          size="icon-lg"
          className={INVERSE_ICON_BUTTON}
          tooltipSide="bottom"
        >
          <areas.toAdmin.icon aria-hidden />
        </IconButton>
      )}
      <UserMenu placement="bar" />
    </header>
  )
}
