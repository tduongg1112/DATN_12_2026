import { Suspense } from "react"
import type { Metadata } from "next"

import { DashboardDiagnosesView } from "@/components/dashboard/dashboard-diagnoses-view"
import { AdminPageShell } from "@/components/layout/page-shells"
import { DASHBOARD_TEXT } from "@/lib/dashboard/text"

export const metadata: Metadata = {
  title: DASHBOARD_TEXT.vi.DIAGNOSES_TITLE,
}

/**
 * S2 Chi tiết chỉ số `/admin/diagnoses` (UC07 US-03; design_system/screens/dashboard.md).
 * Page header do `DashboardDiagnosesView` vẽ vì tiêu đề và dòng tóm tắt theo bộ lọc trên URL;
 * đọc `useSearchParams` nên bọc `<Suspense>`.
 */
export default function Page() {
  return (
    <AdminPageShell>
      <Suspense fallback={null}>
        <DashboardDiagnosesView />
      </Suspense>
    </AdminPageShell>
  )
}
