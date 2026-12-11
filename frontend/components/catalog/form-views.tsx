"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"

import { EmptyState, ErrorState } from "@/components/ds/states"
import { AdminPageShell } from "@/components/layout/page-shells"
import { Card } from "@/components/ui/card"
import { useApiRequest } from "@/hooks/use-api-request"
import { catalogApi } from "@/lib/api/catalog"
import { CATALOG_TEXT } from "@/lib/catalog/text"
import { useDocumentTitle, useText } from "@/lib/i18n"
import { parsePositiveId, ROUTES } from "@/lib/navigation"

import { CropForm, CropFormSkeleton } from "./crop-form"
import { DiseaseForm, DiseaseFormSkeleton } from "./disease-form"

export { CropFormSkeleton, DiseaseFormSkeleton }

/** Bốn màn biểu mẫu S2, S5; giá trị là khoá tiêu đề trong `CATALOG_TEXT`. */
type FormPage = "ADD_DISEASE" | "EDIT_DISEASE" | "ADD_CROP" | "EDIT_CROP"

/**
 * Khung trang của S2, S5: tiêu đề, nút quay lại và breadcrumb "Danh mục bệnh › Thêm bệnh / Sửa
 * bệnh", "Danh mục loại cây › Thêm loại cây / Sửa loại cây" (screens/catalog.md v2.1) theo ngôn
 * ngữ đang dùng; đặt tiêu đề tab trình duyệt (`metadata` của trang chỉ có bản tiếng Việt).
 */
export function CatalogFormShell({
  page,
  children,
}: {
  page: FormPage
  children: React.ReactNode
}) {
  const T = useText(CATALOG_TEXT)
  const title = T[page]
  useDocumentTitle(title)
  const crops = page === "ADD_CROP" || page === "EDIT_CROP"
  const parentHref = crops ? ROUTES.catalogCrops : ROUTES.catalog
  return (
    <AdminPageShell
      title={title}
      backHref={parentHref}
      backBehavior="history"
      breadcrumb={[
        { label: crops ? T.CROPS : T.DISEASES, href: parentHref },
        { label: title },
      ]}
    >
      {children}
    </AdminPageShell>
  )
}

/** S2 Thêm bệnh `/admin/catalog/diseases/new?classCode=` (chọn sẵn mã lớp khi đi từ S6). */
export function NewDiseaseView() {
  const classCode = useSearchParams().get("classCode")?.slice(0, 100) ?? ""
  return <DiseaseForm mode={{ kind: "create", classCode }} />
}

/** Không tìm thấy (id sai, 404): minh hoạ `not-found`, nút quay về danh mục (DS 7.14). */
function NotFound({
  backLabel,
  backHref,
}: {
  backLabel: string
  backHref: string
}) {
  const T = useText(CATALOG_TEXT)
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
  const T = useText(CATALOG_TEXT)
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
  const T = useText(CATALOG_TEXT)
  const id = parsePositiveId(useSearchParams().get("id"))
  const { data, error, reload } = useApiRequest(
    id === null ? null : `admin-crop:${id}`,
    (signal) => catalogApi.crop(id ?? 0, signal)
  )
  if (id === null || error?.status === 404 || error?.status === 400) {
    return (
      <NotFound backLabel={T.BACK_TO_CROPS} backHref={ROUTES.catalogCrops} />
    )
  }
  if (error) return <ErrorState message={error.message} onRetry={reload} />
  if (data?.id !== id) return <CropFormSkeleton />
  return <CropForm key={data.id} crop={data} />
}
