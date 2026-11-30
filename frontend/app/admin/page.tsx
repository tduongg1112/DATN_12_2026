import { Suspense } from "react"
import type { Metadata } from "next"

import {
  DashboardSkeleton,
  DashboardView,
} from "@/components/dashboard/dashboard-view"
import { AdminPageShell } from "@/components/layout/page-shells"
import { DASHBOARD_TEXT } from "@/lib/dashboard/text"

export const metadata: Metadata = { title: DASHBOARD_TEXT.PAGE_TITLE }

/**
 * S1 Dashboard `/admin` (UC07; design_system/screens/dashboard.md), trang mặc định của quản
 * trị viên sau khi đăng nhập (C4 UC01 5a). Khoảng thời gian trên URL, đọc bằng
 * `useSearchParams` nên bọc `<Suspense>`.
 */
export default function Page() {
  return (
    <AdminPageShell title={DASHBOARD_TEXT.PAGE_TITLE}>
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardView />
      </Suspense>
    </AdminPageShell>
  )
}
