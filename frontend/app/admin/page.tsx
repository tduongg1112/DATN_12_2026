import type { Metadata } from "next"

import { EmptyState } from "@/components/ds/states"
import { AdminPageShell } from "@/components/layout/page-shells"
import { Card } from "@/components/ui/card"

export const metadata: Metadata = { title: "Dashboard" }

/**
 * Trang tạm của khu quản trị (khuôn Tổng quan). Nghiệp vụ làm ở feature `dashboard`
 * (design_system/screens/dashboard.md). Minh hoạ `maintenance` (DS 5.2), Dương chốt 27/11.
 */
export default function Page() {
  return (
    <AdminPageShell title="Dashboard">
      <Card>
        <EmptyState illustration="maintenance" message="Trang đang được xây dựng." />
      </Card>
    </AdminPageShell>
  )
}
