import { Suspense } from "react"
import type { Metadata } from "next"

import {
  CatalogFormShell,
  DiseaseFormSkeleton,
  EditDiseaseView,
} from "@/components/catalog/form-views"
import { CATALOG_TEXT } from "@/lib/catalog/text"

export const metadata: Metadata = { title: CATALOG_TEXT.vi.EDIT_DISEASE }

/**
 * S2 Sửa bệnh `/admin/catalog/diseases/edit?id=` (design_system/screens/catalog.md). Tiêu đề,
 * breadcrumb theo ngôn ngữ do `CatalogFormShell` vẽ.
 */
export default function Page() {
  return (
    <CatalogFormShell page="EDIT_DISEASE">
      <Suspense fallback={<DiseaseFormSkeleton />}>
        <EditDiseaseView />
      </Suspense>
    </CatalogFormShell>
  )
}
