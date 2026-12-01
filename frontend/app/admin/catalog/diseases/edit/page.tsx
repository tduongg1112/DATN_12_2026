import { Suspense } from "react"
import type { Metadata } from "next"

import {
  DiseaseFormSkeleton,
  EditDiseaseView,
} from "@/components/catalog/form-views"
import { AdminPageShell } from "@/components/layout/page-shells"
import { CATALOG_TEXT as T } from "@/lib/catalog/text"
import { ROUTES } from "@/lib/navigation"

export const metadata: Metadata = { title: T.EDIT_DISEASE }

/** S2 Sửa bệnh `/admin/catalog/diseases/edit?id=` (design_system/screens/catalog.md). */
export default function Page() {
  return (
    <AdminPageShell
      title={T.EDIT_DISEASE}
      backHref={ROUTES.catalog}
      breadcrumb={[
        { label: T.DISEASES, href: ROUTES.catalog },
        { label: T.EDIT_DISEASE },
      ]}
    >
      <Suspense fallback={<DiseaseFormSkeleton />}>
        <EditDiseaseView />
      </Suspense>
    </AdminPageShell>
  )
}
