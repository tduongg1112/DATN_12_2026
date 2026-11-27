import { Suspense } from "react"
import type { Metadata } from "next"

import { UserPageShell } from "@/components/layout/page-shells"
import { PlantFormSkeleton } from "@/components/plants/plant-form"
import { NewPlantView } from "@/components/plants/plant-form-views"
import { ROUTES } from "@/lib/navigation"
import { PLANTS_TEXT } from "@/lib/plants/text"

export const metadata: Metadata = { title: PLANTS_TEXT.ADD }

/**
 * S2 Thêm cây `/plants/new` (`?diagnosisId=` khi tạo từ kết quả chẩn đoán). Khuôn Biểu mẫu 720
 * (DS 6.6, M8; design_system/screens/my_plants.md). Nút quay lại về trang trước trong app.
 */
export default function Page() {
  return (
    <UserPageShell
      title={PLANTS_TEXT.ADD}
      backHref={ROUTES.plants}
      backBehavior="history"
    >
      <Suspense fallback={<PlantFormSkeleton />}>
        <NewPlantView />
      </Suspense>
    </UserPageShell>
  )
}
