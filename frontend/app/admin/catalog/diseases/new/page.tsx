import { Suspense } from "react"
import type { Metadata } from "next"

import {
  DiseaseFormSkeleton,
  NewDiseaseView,
} from "@/components/catalog/form-views"
import { AdminPageShell } from "@/components/layout/page-shells"
import { CATALOG_TEXT as T } from "@/lib/catalog/text"
import { ROUTES } from "@/lib/navigation"

export const metadata: Metadata = { title: T.ADD_DISEASE }

/** S2 Thêm bệnh `/admin/catalog/diseases/new?classCode=` (design_system/screens/catalog.md). */
export default function Page() {
  return (
    <AdminPageShell
      title={T.ADD_DISEASE}
      backHref={ROUTES.catalog}
      breadcrumb={[
        { label: T.DISEASES, href: ROUTES.catalog },
        { label: T.ADD_DISEASE },
      ]}
    >
      <Suspense fallback={<DiseaseFormSkeleton />}>
        <NewDiseaseView />
      </Suspense>
    </AdminPageShell>
  )
}
