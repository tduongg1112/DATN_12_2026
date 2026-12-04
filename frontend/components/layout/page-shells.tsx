"use client"

import * as React from "react"

import type { BreadcrumbItem } from "@/components/ds/breadcrumb"
import { MobileDock } from "@/components/ds/mobile-dock"
import { PageHeader } from "@/components/ds/page-header"
import { useUnreadCount } from "@/hooks/use-unread-count"
import { useAuth } from "@/lib/auth"
import { USER_NAV } from "@/lib/navigation"
import { useRecordPageVisit } from "@/lib/navigation-history"
import { cn } from "@/lib/utils"

import { ContentBar } from "./content-bar"
import { LanguageToggle } from "./language-toggle"
import { MobileBar } from "./mobile-bar"
import { PageBreadcrumbProvider } from "./page-breadcrumb"
import { AppSidebar, type AppArea } from "./sidebar"
import { useSidebarCollapsed } from "./sidebar-state"
import { useText } from "@/lib/i18n"

interface ShellProps {
  title?: string
  /** Mô tả dưới tiêu đề page header (`type-body text-fg-subtle`, DS 6.5). */
  description?: string
  backHref?: string
  /** Xem `PageHeader`. "history": về trang trước trong app, mở thẳng thì về `backHref`. */
  backBehavior?: "link" | "history"
  /** Nhóm hành động bên phải page header (tối đa 1 Primary, DS 6.5). */
  actions?: React.ReactNode
  /**
   * Breadcrumb ở thanh trên (DS 6.5 bản 2.1): chỉ màn chi tiết và khu quản trị. Mục cuối là
   * trang hiện tại (không có `href`). Tên động thì view gọi `usePageBreadcrumb`.
   */
  breadcrumb?: BreadcrumbItem[]
  /**
   * Nền dưới 768 (bộ mobile `06` mục Khuôn trang, DS2-33): `hero` là nền sage của màn trung
   * tâm (trang chủ); mặc định là nền trang `canvas`. Từ 768 luôn là `canvas`.
   */
  tone?: "default" | "hero"
  children: React.ReactNode
}

/**
 * Khung app (DS 6.4, 6.5 bản 2.1 + DS2-02): sidebar trái từ 768, kèm thanh trên vùng nội dung
 * (cao 64, breadcrumb bên trái, thông báo và menu tài khoản bên phải; DS2-24); dưới 768 là
 * thanh trên nền tối + dock đáy (khu người dùng) hoặc drawer (khu quản trị). Nội dung nằm dưới
 * thanh trên: page header cách thanh trên 32 (mobile 16), padding ngang 16 / 24 / 32, dưới 48
 * (mobile khu người dùng chừa 88 cho dock). Khu người dùng giới hạn 1216 và căn giữa; khu quản
 * trị dùng hết bề rộng để bảng có chỗ (DS 6.3).
 */
function AppFrame({
  area,
  breadcrumb,
  tone = "default",
  children,
}: {
  area: AppArea
  breadcrumb?: BreadcrumbItem[]
  tone?: ShellProps["tone"]
  children: React.ReactNode
}) {
  const userNav = useText(USER_NAV)
  const { user } = useAuth()
  const unreadCount = useUnreadCount(user !== null && user !== undefined)
  const [collapsed, toggle] = useSidebarCollapsed()

  return (
    <PageBreadcrumbProvider items={breadcrumb}>
      <div
        className={cn(
          "flex min-h-dvh bg-canvas",
          tone === "hero" && "max-md:bg-(--surface-hero)"
        )}
      >
        <AppSidebar area={area} collapsed={collapsed} onToggle={toggle} />
        <div className="flex min-w-0 flex-1 flex-col">
          <MobileBar area={area} unreadCount={unreadCount} />
          <ContentBar area={area} unreadCount={unreadCount} />
          <main
            className={cn(
              "w-full min-w-0 flex-1 px-4 pt-4 md:px-6 md:pt-8 md:pb-12 lg:px-8",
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
        {area === "user" && <MobileDock items={userNav} />}
      </div>
    </PageBreadcrumbProvider>
  )
}

/** Khung trang khu người dùng (USER và ADMIN, OQ-22). */
export function UserPageShell({
  title,
  description,
  backHref,
  backBehavior,
  actions,
  breadcrumb,
  tone,
  children,
}: ShellProps) {
  useRecordPageVisit()
  return (
    <AppFrame area="user" breadcrumb={breadcrumb} tone={tone}>
      <PageHeader
        title={title}
        description={description}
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
  description,
  backHref,
  backBehavior,
  actions,
  breadcrumb,
  children,
}: ShellProps) {
  return (
    <AppFrame area="admin" breadcrumb={breadcrumb}>
      <PageHeader
        title={title}
        description={description}
        backHref={backHref}
        backBehavior={backBehavior}
        actions={actions}
      />
      {children}
    </AppFrame>
  )
}

/**
 * Khuôn "Xác thực" (DS 6.6, mục 8): nền `canvas`, card 440 giữa màn, viền `border-line-card`
 * và bóng `shadow-card` (DS 7.8 bản 2.1), bo 16,
 * padding 32 (mobile 24; dưới 768 bo 32, không viền, không bóng theo bộ mobile, DS2-33). Logo,
 * tiêu đề và nội dung do từng màn vẽ trong card
 * (design_system/screens/auth.md).
 * Nút đổi ngôn ngữ ở góc trên phải màn, ngoài card, cách mép 16 (< 768) hoặc 24 (≥ 768) cộng
 * safe-area (DS 7.20, design_system/screens/i18n.md T3). Nút nằm trên một hàng riêng để không
 * đè lên card khi màn thấp; card căn giữa phần còn lại.
 */
export function FormShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col bg-canvas px-4 pt-[calc(16px+env(safe-area-inset-top,0px))] pb-[calc(32px+env(safe-area-inset-bottom,0px))] md:px-6 md:pt-[calc(24px+env(safe-area-inset-top,0px))]">
      <div className="flex justify-end">
        <LanguageToggle />
      </div>
      <div className="flex flex-1 items-center justify-center pt-4">
        <div className="w-full max-w-110 rounded-2xl border border-line-card bg-surface p-6 shadow-card max-md:rounded-(--radius-m-card) md:p-8">
          {children}
        </div>
      </div>
    </main>
  )
}
