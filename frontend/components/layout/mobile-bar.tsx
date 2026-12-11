"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { Menu } from "lucide-react"

import { IconButton } from "@/components/ds/icon-button"
import { Logo } from "@/components/ds/logo"
import { CANVAS_CONTROL_CLASS } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import { useAuth } from "@/lib/auth"
import { PRODUCT_NAME } from "@/lib/brand"
import { AREA_SWITCH } from "@/lib/navigation"

import { NotificationButton } from "./notification-bell"
import { AdminTag, AreaSwitchLink, NavGroups, type AppArea } from "./sidebar"
import { UserMenu } from "./user-menu"
import { UI_TEXT, useText } from "@/lib/i18n"

/** ✎ Chữ Claude soạn, Dương duyệt 26/11 (đợt v2). */

/**
 * Thanh trên mobile (< 768; DS 6.2 bản v4, DS4-10): cao 56, **nền Oat mờ** (nội dung cuộn phía
 * sau nhoè đi),
 * gồm logo, chuông, avatar (nút tròn trắng). Khu quản trị có nút `Menu` mở điều hướng dạng
 * drawer trái nền trắng (DS 6.3); khu người dùng điều hướng bằng dock đáy. ADMIN ở khu người
 * dùng có lối sang khu quản trị (OQ-22).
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
    <header
      data-on="canvas"
      className="sticky top-0 z-[var(--z-topnav)] flex h-[calc(var(--size-topnav)+env(safe-area-inset-top,0px))] shrink-0 items-center gap-2 bg-canvas/80 px-5 pt-[env(safe-area-inset-top,0px)] backdrop-blur-md md:hidden"
    >
      {area === "admin" && (
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <IconButton
            label={ui.OPEN_MENU}
            variant="secondary-gray"
            className={cn("text-icon", CANVAS_CONTROL_CLASS)}
            tooltipSide="bottom"
            onClick={() => setMenuOpen(true)}
          >
            <Menu aria-hidden />
          </IconButton>
          <SheetContent side="left" className="gap-0 p-0">
            <SheetTitle className="sr-only">{PRODUCT_NAME}</SheetTitle>
            <div className="flex h-18 shrink-0 items-center gap-2.5 py-0 pr-12 pl-5">
              <Logo />
              <AdminTag />
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-3.5 py-2">
              <NavGroups area={area} collapsed={false} />
            </div>
            <div className="px-3.5 pt-2 pb-[calc(14px+env(safe-area-inset-bottom,0px))]">
              <AreaSwitchLink area={area} collapsed={false} />
            </div>
          </SheetContent>
        </Sheet>
      )}
      <Logo className="min-w-0 flex-1" />
      {user && <NotificationButton count={unreadCount} placement="bar" />}
      {user?.role === "ADMIN" && area === "user" && (
        <IconButton
          label={areas.toAdmin.label}
          href={areas.toAdmin.href}
          variant="secondary-gray"
          className={cn("text-icon", CANVAS_CONTROL_CLASS)}
          tooltipSide="bottom"
        >
          <areas.toAdmin.icon aria-hidden />
        </IconButton>
      )}
      <UserMenu placement="bar" />
    </header>
  )
}
