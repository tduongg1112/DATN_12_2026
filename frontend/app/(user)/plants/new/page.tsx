import { Suspense } from "react"
import type { Metadata } from "next"

import { PlantFormSkeleton } from "@/components/plants/plant-form"
import {
  NewPlantView,
  PlantFormShell,
} from "@/components/plants/plant-form-views"
import { PLANTS_TEXT } from "@/lib/plants/text"

export const metadata: Metadata = { title: PLANTS_TEXT.vi.ADD }

/**
 * S2 Thêm cây `/plants/new` (`?diagnosisId=` khi tạo từ kết quả chẩn đoán). Khuôn Biểu mẫu 720
 * (DS 6.6, M8; design_system/screens/my_plants.md). Nút quay lại về trang trước trong app.
 * Tiêu đề page header theo ngôn ngữ đang chọn nên khung trang do `PlantFormShell` (client) vẽ.
 */
export default function Page() {
  return (
    <PlantFormShell kind="new">
      <Suspense fallback={<PlantFormSkeleton />}>
        <NewPlantView />
      </Suspense>
    </PlantFormShell>
  )
}
