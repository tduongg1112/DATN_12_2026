import { Suspense } from "react"
import type { Metadata } from "next"

import { DiseaseListView } from "@/components/catalog/disease-list-view"
import { PageSkeleton } from "@/components/ds/states"
import { AdminPageShell } from "@/components/layout/page-shells"
import { CATALOG_TEXT } from "@/lib/catalog/text"

export const metadata: Metadata = { title: CATALOG_TEXT.vi.DISEASES }

/**
 * S1 Danh mục bệnh `/admin/catalog` (UC06; design_system/screens/catalog.md). Page header do
 * `DiseaseListView` vẽ vì nút "Thêm bệnh" ẩn khi danh mục rỗng.
 */
export default function Page() {
  return (
    <AdminPageShell>
      <Suspense fallback={<PageSkeleton />}>
        <DiseaseListView />
      </Suspense>
    </AdminPageShell>
  )
}
