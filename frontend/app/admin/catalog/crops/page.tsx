import type { Metadata } from "next"

import { CropListView } from "@/components/catalog/crop-list-view"
import { AdminPageShell } from "@/components/layout/page-shells"
import { CATALOG_TEXT } from "@/lib/catalog/text"

export const metadata: Metadata = { title: CATALOG_TEXT.vi.CROPS }

/** S4 Danh mục loại cây `/admin/catalog/crops` (C4 1d → 3d). Page header do `CropListView` vẽ. */
export default function Page() {
  return (
    <AdminPageShell>
      <CropListView />
    </AdminPageShell>
  )
}
