import type { Metadata } from "next"

import { CropForm } from "@/components/catalog/crop-form"
import { AdminPageShell } from "@/components/layout/page-shells"
import { CATALOG_TEXT as T } from "@/lib/catalog/text"
import { ROUTES } from "@/lib/navigation"

export const metadata: Metadata = { title: T.ADD_CROP }

/** S5 Thêm loại cây `/admin/catalog/crops/new` (khuôn Biểu mẫu, design_system/screens/catalog.md). */
export default function Page() {
  return (
    <AdminPageShell
      title={T.ADD_CROP}
      backHref={ROUTES.catalogCrops}
      breadcrumb={[
        { label: T.CROPS, href: ROUTES.catalogCrops },
        { label: T.ADD_CROP },
      ]}
    >
      <CropForm crop={null} />
    </AdminPageShell>
  )
}
