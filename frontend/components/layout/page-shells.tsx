"use client"

import * as React from "react"

import { MobileDock } from "@/components/ds/mobile-dock"
import { PageHeader } from "@/components/ds/page-header"
import { useUnreadCount } from "@/hooks/use-unread-count"
import { useAuth } from "@/lib/auth"
import { USER_NAV } from "@/lib/navigation"
import { useRecordPageVisit } from "@/lib/navigation-history"
import { cn } from "@/lib/utils"

import { ContentBar } from "./content-bar"
import { MobileBar } from "./mobile-bar"
import { AppSidebar, type AppArea } from "./sidebar"
import { useSidebarCollapsed } from "./sidebar-state"

/**
 * Khuôn trang cũ (bản homai). DS v2 dùng chung nền `canvas` cho mọi khuôn (DS 6.6), nên
 * `layout` không còn đổi giao diện; tuỳ chọn để trang chưa chuyển chạy tiếp, trang đã chuyển
 * thì bỏ. Xoá ở U3.
 */
export type UserLayout = "hero" | "list" | "detail"

interface ShellProps {
  title?: string
  backHref?: string
  /** Xem `PageHeader`. "history": về trang trước trong app, mở thẳng thì về `backHref`. */
  backBehavior?: "link" | "history"
  /** Nhóm hành động bên phải page header (tối đa 1 Primary, DS 6.5). */
  actions?: React.ReactNode
  children: React.ReactNode
}

/**
 * Khung app (DS 6.4 + DS2-02): sidebar trái từ 768, kèm thanh trên vùng nội dung chứa thông
 * báo và menu tài khoản ở góc phải (Dương chốt 26/11); dưới 768 là thanh trên nền tối + dock
 * đáy (khu người dùng) hoặc drawer (khu quản trị). Nội dung nằm dưới thanh trên: padding ngang
 * 16 / 24 / 32, dưới 48 (mobile khu người dùng chừa 88 cho dock). Khu người dùng giới hạn 1216
 * và căn giữa; khu quản trị dùng hết bề rộng để bảng có chỗ (DS 6.3).
 */
function AppFrame({
  area,
  children,
}: {
  area: AppArea
  children: React.ReactNode
}) {
  const { user } = useAuth()
  const unreadCount = useUnreadCount(user !== null && user !== undefined)
  const [collapsed, toggle] = useSidebarCollapsed()

  return (
    <div className="flex min-h-dvh bg-canvas">
      <AppSidebar area={area} collapsed={collapsed} onToggle={toggle} />
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileBar area={area} unreadCount={unreadCount} />
        <ContentBar area={area} unreadCount={unreadCount} />
        <main
          className={cn(
            "w-full min-w-0 flex-1 px-4 pt-4 md:px-6 md:pt-2 md:pb-12 lg:px-8",
            area === "user"
              ? "pb-[calc(88px+env(safe-area-inset-bottom,0px))]"
              : "pb-12"
          )}
        >
          <div
            className={cn(
              "mx-auto w-full min-w-0",
              area === "user" && "max-w-(--size-container)"
            )}
          >
            {children}
          </div>
        </main>
      </div>
      {area === "user" && <MobileDock items={USER_NAV} />}
    </div>
  )
}

/** Khung trang khu người dùng (USER và ADMIN, OQ-22). */
export function UserPageShell({
  title,
  backHref,
  backBehavior,
  actions,
  children,
}: ShellProps & { layout?: UserLayout }) {
  useRecordPageVisit()
  return (
    <AppFrame area="user">
      <PageHeader
        title={title}
        backHref={backHref}
        backBehavior={backBehavior}
        actions={actions}
      />
      {children}
    </AppFrame>
  )
}

/** Khung trang khu quản trị (chỉ ADMIN): cùng sidebar, menu quản trị (DS2-12). */
export function AdminPageShell({
  title,
  backHref,
  backBehavior,
  actions,
  children,
}: ShellProps) {
  return (
    <AppFrame area="admin">
      <PageHeader
        title={title}
        backHref={backHref}
        backBehavior={backBehavior}
        actions={actions}
      />
      {children}
    </AppFrame>
  )
}

/**
 * Khuôn "Xác thực" (DS 6.6, mục 8): nền `canvas`, card 440 giữa màn, viền mảnh, bo 16,
 * padding 32 (mobile 24). Logo, tiêu đề và nội dung do từng màn vẽ trong card
 * (design_system/screens/auth.md).
 */
export function FormShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-canvas px-4 pt-[calc(32px+env(safe-area-inset-top,0px))] pb-[calc(32px+env(safe-area-inset-bottom,0px))]">
      <div className="w-full max-w-110 rounded-2xl border border-line-subtlest bg-surface p-6 md:p-8">
        {children}
      </div>
    </main>
  )
}
