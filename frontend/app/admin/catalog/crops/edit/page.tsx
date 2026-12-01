import { Suspense } from "react"
import type { Metadata } from "next"

import {
  CatalogFormShell,
  CropFormSkeleton,
  EditCropView,
} from "@/components/catalog/form-views"
import { CATALOG_TEXT } from "@/lib/catalog/text"

export const metadata: Metadata = { title: CATALOG_TEXT.vi.EDIT_CROP }

/**
 * S5 Sửa loại cây `/admin/catalog/crops/edit?id=` (design_system/screens/catalog.md). Tiêu đề,
 * breadcrumb theo ngôn ngữ do `CatalogFormShell` vẽ.
 */
export default function Page() {
  return (
    <CatalogFormShell page="EDIT_CROP">
      <Suspense fallback={<CropFormSkeleton />}>
        <EditCropView />
      </Suspense>
    </CatalogFormShell>
  )
}
