import { Suspense } from "react"
import type { Metadata } from "next"

import { PlantFormSkeleton } from "@/components/plants/plant-form"
import {
  EditPlantView,
  PlantFormShell,
} from "@/components/plants/plant-form-views"
import { PLANTS_TEXT } from "@/lib/plants/text"

export const metadata: Metadata = { title: PLANTS_TEXT.vi.EDIT_TITLE }

/**
 * S4 Sửa cây `/plants/edit?id=…` (design_system/screens/my_plants.md). Tiêu đề page header theo
 * ngôn ngữ đang chọn nên khung trang do `PlantFormShell` (client) vẽ.
 */
export default function Page() {
  return (
    <PlantFormShell kind="edit">
      <Suspense fallback={<PlantFormSkeleton />}>
        <EditPlantView />
      </Suspense>
    </PlantFormShell>
  )
}
