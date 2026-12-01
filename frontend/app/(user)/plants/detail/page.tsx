import { Suspense } from "react"
import type { Metadata } from "next"

import { UserPageShell } from "@/components/layout/page-shells"
import {
  PlantDetailHeader,
  PlantDetailSkeleton,
  PlantDetailView,
} from "@/components/plants/plant-detail-view"
import { PLANTS_TEXT } from "@/lib/plants/text"

export const metadata: Metadata = { title: PLANTS_TEXT.vi.PAGE_TITLE }

/**
 * S3 Chi tiết cây `/plants/detail?id=…` (khuôn Chi tiết, DS 6.6; design_system/screens/
 * my_plants.md). Query string thay cho `[id]` để build được bản tĩnh (fe-coding-rules mục 3).
 * Page header nằm trong `PlantDetailView` vì tiêu đề là tên cây; breadcrumb "Cây trồng của tôi ›
 * {tên cây}" cũng do view đặt (`usePageBreadcrumb`) khi đã có dữ liệu.
 */
export default function Page() {
  return (
    <UserPageShell>
      <Suspense
        fallback={
          <>
            <PlantDetailHeader />
            <PlantDetailSkeleton />
          </>
        }
      >
        <PlantDetailView />
      </Suspense>
    </UserPageShell>
  )
}
