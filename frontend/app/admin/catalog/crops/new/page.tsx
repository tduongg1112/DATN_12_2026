import type { Metadata } from "next"

import { CropForm } from "@/components/catalog/crop-form"
import { CatalogFormShell } from "@/components/catalog/form-views"
import { CATALOG_TEXT } from "@/lib/catalog/text"

export const metadata: Metadata = { title: CATALOG_TEXT.vi.ADD_CROP }

/**
 * S5 Thêm loại cây `/admin/catalog/crops/new` (khuôn Biểu mẫu, design_system/screens/catalog.md).
 * Tiêu đề, breadcrumb theo ngôn ngữ do `CatalogFormShell` vẽ.
 */
export default function Page() {
  return (
    <CatalogFormShell page="ADD_CROP">
      <CropForm crop={null} />
    </CatalogFormShell>
  )
}
