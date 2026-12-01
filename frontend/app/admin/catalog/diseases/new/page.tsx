import { Suspense } from "react"
import type { Metadata } from "next"

import {
  CatalogFormShell,
  DiseaseFormSkeleton,
  NewDiseaseView,
} from "@/components/catalog/form-views"
import { CATALOG_TEXT } from "@/lib/catalog/text"

export const metadata: Metadata = { title: CATALOG_TEXT.vi.ADD_DISEASE }

/**
 * S2 Thêm bệnh `/admin/catalog/diseases/new?classCode=` (design_system/screens/catalog.md).
 * Tiêu đề, breadcrumb theo ngôn ngữ do `CatalogFormShell` vẽ.
 */
export default function Page() {
  return (
    <CatalogFormShell page="ADD_DISEASE">
      <Suspense fallback={<DiseaseFormSkeleton />}>
        <NewDiseaseView />
      </Suspense>
    </CatalogFormShell>
  )
}
