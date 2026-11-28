"use client"

import { useSearchParams } from "next/navigation"

import { EmptyState, ErrorState } from "@/components/ds/states"
import { Card } from "@/components/ui/card"
import { useApiRequest } from "@/hooks/use-api-request"
import { catalogApi } from "@/lib/api/catalog"
import { CATALOG_TEXT as T } from "@/lib/catalog/text"
import { parsePositiveId, ROUTES } from "@/lib/navigation"

import { CropForm, CropFormSkeleton } from "./crop-form"
import { DiseaseForm, DiseaseFormSkeleton } from "./disease-form"

export { CropFormSkeleton, DiseaseFormSkeleton }

/** S2 Thêm bệnh `/admin/catalog/diseases/new?classCode=` (chọn sẵn mã lớp khi đi từ S6). */
export function NewDiseaseView() {
  const classCode = useSearchParams().get("classCode")?.slice(0, 100) ?? ""
  return <DiseaseForm mode={{ kind: "create", classCode }} />
}

/** Không tìm thấy (id sai, 404): minh hoạ `not-found`, nút quay về danh mục (DS 7.14). */
function NotFound({ backLabel, backHref }: { backLabel: string; backHref: string }) {
  return (
    <Card>
      <EmptyState
        illustration="not-found"
        message={T.NOT_FOUND}
        secondaryAction={{ label: backLabel, href: backHref }}
      />
    </Card>
  )
}

/** S2 Sửa bệnh `/admin/catalog/diseases/edit?id=`. */
export function EditDiseaseView() {
  const id = parsePositiveId(useSearchParams().get("id"))
  const { data, error, reload } = useApiRequest(
    id === null ? null : `admin-disease:${id}`,
    (signal) => catalogApi.disease(id ?? 0, signal)
  )
  if (id === null || error?.status === 404 || error?.status === 400) {
    return <NotFound backLabel={T.BACK_TO_DISEASES} backHref={ROUTES.catalog} />
  }
  if (error) return <ErrorState message={error.message} onRetry={reload} />
  if (data?.id !== id) return <DiseaseFormSkeleton />
  return <DiseaseForm key={data.id} mode={{ kind: "edit", disease: data }} />
}

/** S5 Sửa loại cây `/admin/catalog/crops/edit?id=`. */
export function EditCropView() {
  const id = parsePositiveId(useSearchParams().get("id"))
  const { data, error, reload } = useApiRequest(
    id === null ? null : `admin-crop:${id}`,
    (signal) => catalogApi.crop(id ?? 0, signal)
  )
  if (id === null || error?.status === 404 || error?.status === 400) {
    return <NotFound backLabel={T.BACK_TO_CROPS} backHref={ROUTES.catalogCrops} />
  }
  if (error) return <ErrorState message={error.message} onRetry={reload} />
  if (data?.id !== id) return <CropFormSkeleton />
  return <CropForm key={data.id} crop={data} />
}
