"use client"

import { Breadcrumb } from "@/components/ds/breadcrumb"
import { useAuth } from "@/lib/auth"
import { cn } from "@/lib/utils"

import { LanguageToggle } from "./language-toggle"
import { NotificationButton } from "./notification-bell"
import { useCurrentBreadcrumb } from "./page-breadcrumb"
import type { AppArea } from "./sidebar"
import { UserMenu } from "./user-menu"
import { UI_TEXT, useText } from "@/lib/i18n"

/** ✎ Tên vùng breadcrumb cho trình đọc màn hình (R1 v2.1, Dương duyệt 30/11). */

/**
 * Thanh trên vùng nội dung (≥ 768; DS 6.5 bản 2.1, DS2-24 thay dòng "Thanh trên" của
 * docs/ui_v2_migration.md 1.3): cao 64 (`--size-topbar`), nền `surface`, viền dưới
 * `border-line-subtlest`, dính trên cùng. Trái: breadcrumb (chỉ màn chi tiết và khu quản trị,
 * xem `page-breadcrumb.tsx`). Phải: nút đổi ngôn ngữ (DS 7.20, DS2-30), chuông thông báo và menu
 * tài khoản. Nội dung căn theo mép
 * vùng nội dung: khu người dùng giới hạn 1216, khu quản trị dùng hết bề rộng. Dưới 768 dùng
 * thanh trên nền tối (`MobileBar`).
 */
export function ContentBar({
  area,
  unreadCount,
  className,
}: {
  area: AppArea
  unreadCount: number
  /** Chỉ để trang `/dev/design-check` vẽ thanh tĩnh (bỏ `sticky`). */
  className?: string
}) {
  const ui = useText(UI_TEXT)
  const { user } = useAuth()
  const breadcrumb = useCurrentBreadcrumb()
  return (
    <div
      className={cn(
        "sticky top-0 z-[var(--z-topnav)] hidden h-(--size-topbar) shrink-0 border-b border-line-subtlest bg-surface px-6 md:block lg:px-8",
        className
      )}
    >
      <div
        className={cn(
          "mx-auto flex h-full w-full items-center gap-4",
          area === "user" && "max-w-(--size-container)"
        )}
      >
        <div className="min-w-0 flex-1">
          {breadcrumb && breadcrumb.length > 0 && (
            <Breadcrumb items={breadcrumb} label={ui.BREADCRUMB} />
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <LanguageToggle />
          {/* Chuông cần phiên đăng nhập (gọi API); trang dev `/dev/shells/*` chỉ hiện avatar. */}
          {user && <NotificationButton count={unreadCount} />}
          <UserMenu placement="topbar" />
        </div>
      </div>
    </div>
  )
}
