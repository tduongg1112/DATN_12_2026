"use client"

import * as React from "react"

import type { BreadcrumbItem } from "@/components/ds/breadcrumb"

/**
 * Breadcrumb của thanh trên vùng nội dung (DS 6.5 bản 2.1, DS2-24): chỉ có ở màn chi tiết và
 * khu quản trị. Trang đặt breadcrumb tĩnh qua prop `breadcrumb` của `UserPageShell` /
 * `AdminPageShell`; view cần tên động (vd "Cây trồng của tôi › {tên cây}") gọi
 * `usePageBreadcrumb(items)`, giá trị này thắng prop tĩnh cho tới khi view bị gỡ.
 */
interface PageBreadcrumbState {
  items: BreadcrumbItem[] | null
  setOverride: (items: BreadcrumbItem[] | null) => void
}

const PageBreadcrumbContext = React.createContext<PageBreadcrumbState | null>(
  null
)

export function PageBreadcrumbProvider({
  items,
  children,
}: {
  /** Breadcrumb tĩnh của trang (prop của shell). */
  items?: BreadcrumbItem[]
  children: React.ReactNode
}) {
  const [override, setOverride] = React.useState<BreadcrumbItem[] | null>(null)
  const value = React.useMemo<PageBreadcrumbState>(
    () => ({ items: override ?? items ?? null, setOverride }),
    [override, items]
  )
  return (
    <PageBreadcrumbContext.Provider value={value}>
      {children}
    </PageBreadcrumbContext.Provider>
  )
}

/** Breadcrumb đang hiện ở thanh trên (`null` khi trang không có). */
export function useCurrentBreadcrumb(): BreadcrumbItem[] | null {
  return React.useContext(PageBreadcrumbContext)?.items ?? null
}

/**
 * Đặt breadcrumb từ trong view (tên động). Truyền `null` khi dữ liệu chưa có (giữ breadcrumb
 * tĩnh của trang nếu có). So theo nội dung, nên truyền mảng mới mỗi lần render không gây lặp.
 */
export function usePageBreadcrumb(items: BreadcrumbItem[] | null) {
  const setOverride = React.useContext(PageBreadcrumbContext)?.setOverride
  const key = items ? JSON.stringify(items) : ""
  React.useEffect(() => {
    if (!setOverride) return
    setOverride(key ? (JSON.parse(key) as BreadcrumbItem[]) : null)
    return () => setOverride(null)
  }, [key, setOverride])
}
