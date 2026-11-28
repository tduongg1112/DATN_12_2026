import type { Metadata } from "next"

import { CropListView } from "@/components/catalog/crop-list-view"
import { AdminPageShell } from "@/components/layout/page-shells"
import { CATALOG_TEXT as T } from "@/lib/catalog/text"

export const metadata: Metadata = { title: T.CROPS }

/** S4 Danh mục loại cây `/admin/catalog/crops` (C4 1d → 3d). Page header do `CropListView` vẽ. */
export default function Page() {
  return (
    <AdminPageShell>
      <CropListView />
    </AdminPageShell>
  )
}
