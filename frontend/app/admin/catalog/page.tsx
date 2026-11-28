import type { Metadata } from "next"

import { DiseaseListView } from "@/components/catalog/disease-list-view"
import { AdminPageShell } from "@/components/layout/page-shells"
import { CATALOG_TEXT as T } from "@/lib/catalog/text"

export const metadata: Metadata = { title: T.DISEASES }

/**
 * S1 Danh mục bệnh `/admin/catalog` (UC06; design_system/screens/catalog.md). Page header do
 * `DiseaseListView` vẽ vì nút "Thêm bệnh" ẩn khi danh mục rỗng.
 */
export default function Page() {
  return (
    <AdminPageShell>
      <DiseaseListView />
    </AdminPageShell>
  )
}
