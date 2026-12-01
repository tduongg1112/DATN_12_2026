import { Suspense } from "react"
import type { Metadata } from "next"

import {
  DashboardHeader,
  DashboardSkeleton,
  DashboardView,
} from "@/components/dashboard/dashboard-view"
import { AdminPageShell } from "@/components/layout/page-shells"
import { DASHBOARD_TEXT } from "@/lib/dashboard/text"

export const metadata: Metadata = { title: DASHBOARD_TEXT.vi.PAGE_TITLE }

/**
 * S1 Dashboard `/admin` (UC07; design_system/screens/dashboard.md), trang mặc định của quản
 * trị viên sau khi đăng nhập (C4 UC01 5a). Khoảng thời gian trên URL, đọc bằng
 * `useSearchParams` nên bọc `<Suspense>`. Page header nằm trong `DashboardView` vì mô tả và
 * `Segmented` khoảng thời gian theo URL (bản 2.1, P8); không có breadcrumb (trang gốc của khu
 * quản trị, Dương duyệt 1/12 ở R2e).
 */
export default function Page() {
  return (
    <AdminPageShell>
      <Suspense
        fallback={
          <>
            <DashboardHeader />
            <DashboardSkeleton />
          </>
        }
      >
        <DashboardView />
      </Suspense>
    </AdminPageShell>
  )
}
