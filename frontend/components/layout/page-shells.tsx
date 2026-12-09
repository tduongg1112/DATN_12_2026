"use client"

import * as React from "react"

import type { BreadcrumbItem } from "@/components/ds/breadcrumb"
import { MobileDock } from "@/components/ds/mobile-dock"
import {
  PageHeader,
  PageHeaderSlotContext,
  type PageHeaderSlot,
} from "@/components/ds/page-header"
import { useUnreadCount } from "@/hooks/use-unread-count"
import { useAuth } from "@/lib/auth"
import { USER_NAV } from "@/lib/navigation"
import { useRecordPageVisit } from "@/lib/navigation-history"
import { cn } from "@/lib/utils"

import { LanguageToggle } from "./language-toggle"
import { MobileBar } from "./mobile-bar"
import { NotificationButton } from "./notification-bell"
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
   * Breadcrumb của trang. **Bản v3 không vẽ breadcrumb** (DS3-06: thanh trên đã bỏ, màn chi
   * tiết dùng nút quay lại); prop và `usePageBreadcrumb` vẫn nhận dữ liệu để bật lại được mà
   * không phải sửa từng trang.
   */
  breadcrumb?: BreadcrumbItem[]
  /** Không còn tác dụng ở v3 (nền sage của bộ homai đã bỏ, DS3-10); gỡ ở V2 trang chủ. */
  tone?: "default" | "hero"
  children: React.ReactNode
}

/**
 * Khung app của v3 (DS 6.4, 6.5; DS3-05, DS3-10): từ 768 là sidebar trắng nổi bên trái, **không
 * có thanh trên**; nút đổi ngôn ngữ và chuông nằm cùng hàng tiêu đề trang (`ShellUtilities`, đưa
 * xuống mọi `PageHeader` qua `PageHeaderSlotContext`; trang không có page header thì khung vẽ một
 * hàng chỉ có tiện ích), menu tài khoản ở đáy sidebar. Dưới 768 là thanh trên sáng + dock đáy (khu người dùng) hoặc drawer
 * (khu quản trị). Vùng nội dung: padding ngang 16 / 24, trên 16 / 24, dưới 48 (mobile khu người
 * dùng chừa 88 cho dock). Khu người dùng giới hạn 1216 và căn giữa; khu quản trị dùng hết bề
 * rộng để bảng có chỗ (DS 6.3) và gắn `data-area="admin"` để nhận token mật độ cao (DS3-09).
 */
function AppFrame({
  area,
  breadcrumb,
  children,
}: {
  area: AppArea
  breadcrumb?: BreadcrumbItem[]
  children: React.ReactNode
}) {
  const userNav = useText(USER_NAV)
  const { user } = useAuth()
  const unreadCount = useUnreadCount(user !== null && user !== undefined)
  const [collapsed, toggle] = useSidebarCollapsed()

  // Số page header có nội dung đang hiện (của khung hoặc do view tự vẽ).
  const [headerCount, setHeaderCount] = React.useState(0)
  const register = React.useCallback(() => {
    setHeaderCount((n) => n + 1)
    return () => setHeaderCount((n) => n - 1)
  }, [])
  const signedIn = user !== null && user !== undefined
  const slot = React.useMemo<PageHeaderSlot>(
    () => ({
      utilities: (
        <ShellUtilities signedIn={signedIn} unreadCount={unreadCount} />
      ),
      register,
    }),
    [signedIn, unreadCount, register]
  )

  return (
    <PageBreadcrumbProvider items={breadcrumb}>
      <PageHeaderSlotContext.Provider value={slot}>
        <div data-area={area} className="flex min-h-dvh bg-canvas">
          <AppSidebar area={area} collapsed={collapsed} onToggle={toggle} />
          <div className="flex min-w-0 flex-1 flex-col">
            <MobileBar area={area} unreadCount={unreadCount} />
            <main
              className={cn(
                "w-full min-w-0 flex-1 px-4 pt-2 md:px-6 md:pt-6 md:pb-12",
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
                {headerCount === 0 && (
                  <div
                    data-on="canvas"
                    className="mb-6 hidden min-h-10 items-center justify-end gap-2 md:flex"
                  >
                    {slot.utilities}
                  </div>
                )}
                {children}
              </div>
            </main>
          </div>
          {area === "user" && <MobileDock items={userNav} />}
        </div>
      </PageHeaderSlotContext.Provider>
    </PageBreadcrumbProvider>
  )
}

/**
 * Tiện ích của khung ở hàng tiêu đề trang (≥ 768; DS3-05): nút đổi ngôn ngữ (DS 7.20) và chuông
 * thông báo. Chuông cần phiên đăng nhập (gọi API); trang dev `/dev/shells/*` chỉ hiện nút ngôn ngữ.
 */
function ShellUtilities({
  signedIn,
  unreadCount,
}: {
  signedIn: boolean
  unreadCount: number
}) {
  return (
    <>
      <LanguageToggle />
      {signedIn && <NotificationButton count={unreadCount} />}
    </>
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
  children,
}: ShellProps) {
  useRecordPageVisit()
  return (
    <AppFrame area="user" breadcrumb={breadcrumb}>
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
 * Khuôn "Xác thực" (DS 6.6, mục 8; bản v3): nền `canvas`, card trắng 440 giữa màn, bo 28, không
 * viền, không bóng, padding 36 (dưới 768: 24). Logo, tiêu đề và nội dung do từng màn vẽ trong
 * card (design_system/screens/auth.md).
 * Nút đổi ngôn ngữ ở góc trên phải màn, ngoài card, cách mép 16 (< 768) hoặc 24 (≥ 768) cộng
 * safe-area (DS 7.20, design_system/screens/i18n.md T3). Nút nằm trên một hàng riêng để không
 * đè lên card khi màn thấp; card căn giữa phần còn lại.
 */
export function FormShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col bg-canvas px-4 pt-[calc(16px+env(safe-area-inset-top,0px))] pb-[calc(32px+env(safe-area-inset-bottom,0px))] md:px-6 md:pt-[calc(24px+env(safe-area-inset-top,0px))]">
      <div data-on="canvas" className="flex justify-end">
        <LanguageToggle />
      </div>
      <div className="flex flex-1 items-center justify-center pt-4">
        <div className="w-full max-w-110 rounded-2xl border border-line-card bg-surface p-6 shadow-card md:p-9">
          {children}
        </div>
      </div>
    </main>
  )
}
