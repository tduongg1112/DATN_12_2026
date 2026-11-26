"use client"

import { useAuth } from "@/lib/auth"
import { cn } from "@/lib/utils"

import { NotificationButton } from "./notification-bell"
import type { AppArea } from "./sidebar"
import { UserMenu } from "./user-menu"

/**
 * Thanh trên vùng nội dung (≥ 768, Dương chốt 26/11; docs/ui_v2_migration.md 1.3): cao 56,
 * nền `canvas`, dính trên cùng, không kẻ viền. Góc phải là chuông thông báo và menu tài khoản.
 * Phần bên phải căn theo mép nội dung: khu người dùng giới hạn 1216, khu quản trị dùng hết
 * bề rộng. Dưới 768 dùng thanh trên nền tối (`MobileBar`).
 */
export function ContentBar({
  area,
  unreadCount,
}: {
  area: AppArea
  unreadCount: number
}) {
  const { user } = useAuth()
  return (
    <div className="sticky top-0 z-[var(--z-topnav)] hidden h-14 shrink-0 bg-canvas px-6 md:block lg:px-8">
      <div
        className={cn(
          "mx-auto flex h-full w-full items-center justify-end gap-1",
          area === "user" && "max-w-(--size-container)"
        )}
      >
        {/* Chuông cần phiên đăng nhập (gọi API); trang dev `/dev/shells/*` chỉ hiện avatar. */}
        {user && <NotificationButton count={unreadCount} />}
        <UserMenu placement="topbar" />
      </div>
    </div>
  )
}
