"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"
import { Sprout } from "lucide-react"

import { EmptyState, ErrorState } from "@/components/ds/states"
import { UserPageShell } from "@/components/layout/page-shells"
import { Card } from "@/components/ui/card"
import { useApiRequest } from "@/hooks/use-api-request"
import { diagnosesApi } from "@/lib/api/diagnoses"
import { plantsApi } from "@/lib/api/plants"
import { DIAGNOSIS_TEXT } from "@/lib/diagnosis/text"
import { useDocumentTitle, useText } from "@/lib/i18n"
import { parsePositiveId, ROUTES } from "@/lib/navigation"
import { PLANTS_TEXT } from "@/lib/plants/text"

import { PlantForm, PlantFormSkeleton } from "./plant-form"

/**
 * Khung trang S2 Thêm cây, S4 Sửa cây: tiêu đề page header và tiêu đề tab theo ngôn ngữ đang
 * chọn (`page.tsx` là server component, chỉ giữ bản tiếng Việt trong `metadata`). Nút quay lại
 * về trang trước trong app, mở thẳng thì về `/plants`.
 */
export function PlantFormShell({
  kind,
  children,
}: {
  kind: "new" | "edit"
  children: React.ReactNode
}) {
  const T = useText(PLANTS_TEXT)
  const title = kind === "new" ? T.ADD : T.EDIT_TITLE
  useDocumentTitle(title)
  return (
    <UserPageShell
      title={title}
      backHref={ROUTES.plants}
      backBehavior="history"
    >
      {children}
    </UserPageShell>
  )
}

function NotFound() {
  const T = useText(PLANTS_TEXT)
  const diagnosisText = useText(DIAGNOSIS_TEXT)
  return (
    <Card>
      <EmptyState
        illustration="not-found"
        icon={Sprout}
        message={diagnosisText.NOT_FOUND}
        secondaryAction={{ label: T.BACK_TO_PLANTS, href: ROUTES.plants }}
      />
    </Card>
  )
}

/**
 * S2 Thêm cây `/plants/new`. Có `?diagnosisId=` thì tạo cây từ kết quả chẩn đoán (A2), loại
 * cây điền sẵn theo lượt (C4 UC02 bước 14). Đọc `useSearchParams` nên bọc `<Suspense>`.
 */
export function NewPlantView() {
  const searchParams = useSearchParams()
  const raw = searchParams.get("diagnosisId")
  const diagnosisId = parsePositiveId(raw)
  const diagnosis = useApiRequest(
    diagnosisId === null ? null : `diagnosis:${diagnosisId}`,
    (signal) => diagnosesApi.get(diagnosisId ?? 0, signal)
  )

  if (raw === null) return <PlantForm mode={{ kind: "create" }} />
  if (diagnosisId === null || diagnosis.error?.status === 404) {
    return <NotFound />
  }
  if (diagnosis.error) {
    return (
      <ErrorState
        message={diagnosis.error.message}
        onRetry={diagnosis.reload}
      />
    )
  }
  if (diagnosis.data?.id !== diagnosisId) return <PlantFormSkeleton />
  return (
    <PlantForm
      mode={{
        kind: "fromDiagnosis",
        diagnosisId,
        cropId: diagnosis.data.crop.id,
      }}
    />
  )
}

/** S4 Sửa cây `/plants/edit?id=`. */
export function EditPlantView() {
  const searchParams = useSearchParams()
  const id = parsePositiveId(searchParams.get("id"))
  const plant = useApiRequest(id === null ? null : `plant:${id}`, (signal) =>
    plantsApi.get(id ?? 0, signal)
  )

  if (
    id === null ||
    plant.error?.status === 404 ||
    plant.error?.status === 400
  ) {
    return <NotFound />
  }
  if (plant.error) {
    return <ErrorState message={plant.error.message} onRetry={plant.reload} />
  }
  if (plant.data?.id !== id) return <PlantFormSkeleton />
  return <PlantForm key={id} mode={{ kind: "edit", plant: plant.data }} />
}
