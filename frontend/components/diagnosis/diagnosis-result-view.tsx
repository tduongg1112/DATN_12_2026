"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"
import { ScanSearch } from "lucide-react"

import { CoverImage } from "@/components/ds/cover-image"
import { PageHeader } from "@/components/ds/page-header"
import { EmptyState, ErrorState } from "@/components/ds/states"
import { UserPageShell } from "@/components/layout/page-shells"
import { Card } from "@/components/ui/card"
import { useApiRequest } from "@/hooks/use-api-request"
import { diagnosesApi } from "@/lib/api/diagnoses"
import { useAuth } from "@/lib/auth"
import { rememberedResult } from "@/lib/diagnosis/result-cache"
import { DIAGNOSIS_TEXT, formatDiagnosisTime } from "@/lib/diagnosis/text"
import { useDocumentTitle, useLocale, useText } from "@/lib/i18n"
import { parsePositiveId, ROUTES } from "@/lib/navigation"
import type { DiagnosisResult } from "@/lib/types/diagnosis"
import type { PlantLink } from "@/lib/types/plants"

import {
  ResultAgainAction,
  ResultDetail,
  ResultPhotoCard,
  ResultSkeleton,
} from "./result-cards"

/**
 * Trang S5 Kết quả `/diagnose/result?id=…` (khuôn Chi tiết, DS 6.6): khung trang với breadcrumb
 * "Chẩn đoán › Kết quả chẩn đoán" (DS 6.5 bản 2.1) và tiêu đề tab theo ngôn ngữ đang dùng
 * (feature `i18n`). Page header nằm trong `DiagnosisResultView` vì mô tả "Tra cứu lúc …" phụ
 * thuộc dữ liệu. Đọc `useSearchParams` nên bọc `<Suspense>`.
 */
export function DiagnosisResultPage() {
  const T = useText(DIAGNOSIS_TEXT)
  useDocumentTitle(T.RESULT_TITLE)
  return (
    <UserPageShell
      breadcrumb={[
        { label: T.PAGE_TITLE, href: ROUTES.diagnose },
        { label: T.RESULT_TITLE },
      ]}
    >
      <React.Suspense
        fallback={
          <>
            <ResultPageHeader />
            <ResultSkeleton />
          </>
        }
      >
        <DiagnosisResultView />
      </React.Suspense>
    </UserPageShell>
  )
}

/**
 * Page header của S5 (v3, DS3-07, Figma U3): nút quay lại (về trang trước trong app; mở thẳng
 * thì về `/diagnose`), tiêu đề "Kết quả chẩn đoán", mô tả "Tra cứu lúc {thời gian}" khi đã có
 * dữ liệu, và `actions` "Chẩn đoán lại" (`ResultAgainAction`) khi dạng kết quả có nút này.
 * Breadcrumb do trang truyền qua shell nhưng v3 không vẽ (DS3-06).
 */
export function ResultPageHeader({
  description,
  actions,
}: {
  description?: string
  actions?: React.ReactNode
}) {
  const T = useText(DIAGNOSIS_TEXT)
  return (
    <PageHeader
      title={T.RESULT_TITLE}
      description={description}
      backHref={ROUTES.diagnose}
      backBehavior="history"
      actions={actions}
    />
  )
}

/**
 * S5 Kết quả `/diagnose/result?id=` (US-05, US-08; BR-12, 14 → 21). Vừa chẩn đoán xong thì
 * dùng kết quả D1 đang giữ trong bộ nhớ; mở lại hoặc tải lại trang thì gọi D2.
 */
export function DiagnosisResultView() {
  const T = useText(DIAGNOSIS_TEXT)
  const searchParams = useSearchParams()
  const id = parsePositiveId(searchParams.get("id"))
  const { user } = useAuth()
  const locale = useLocale()
  const remembered =
    id === null ? undefined : rememberedResult(id, user?.id, locale)
  const request = useApiRequest(
    id === null || remembered ? null : `diagnosis:${id}`,
    (signal) => diagnosesApi.get(id ?? 0, signal)
  )
  const data =
    remembered ?? (request.data?.id === id ? request.data : undefined)

  // Thiếu id, id sai, lượt của người khác hoặc chưa hoàn tất đều là không tìm thấy (OQ-29).
  if (
    id === null ||
    request.error?.status === 404 ||
    request.error?.status === 400
  ) {
    return (
      <>
        <ResultPageHeader />
        <Card>
          <EmptyState
            illustration="not-found"
            icon={ScanSearch}
            message={T.NOT_FOUND}
            secondaryAction={{ label: T.GO_DIAGNOSE, href: ROUTES.diagnose }}
          />
        </Card>
      </>
    )
  }
  if (request.error) {
    return (
      <>
        <ResultPageHeader />
        <ErrorState message={request.error.message} onRetry={request.reload} />
      </>
    )
  }
  if (!data) {
    return (
      <>
        <ResultPageHeader />
        <ResultSkeleton />
      </>
    )
  }
  return (
    <ResultContent
      key={data.id}
      result={data}
      plantLink={remembered?.plantLink ?? null}
    />
  )
}

/**
 * S5 bản v3 (design_system/screens/diagnosis.md S5; DS3-07, DS3-08; P1, P2, P5): bố cục dùng
 * chung `ResultDetail` với chi tiết tra cứu. Card ảnh chỉ có ảnh đã chỉnh, vuông; lưu ý gồm câu
 * tham khảo (BR-20) và "Kết quả đã được lưu vào Lịch sử tra cứu." (BR-14). Lượt `UNCERTAIN` dùng
 * "Chụp lại" trong card, không có nút ở hàng tiêu đề.
 */
function ResultContent({
  result,
  plantLink,
}: {
  result: DiagnosisResult
  /** Kết quả gắn cây ngay lúc chẩn đoán từ hồ sơ cây (chỉ có khi vừa chẩn đoán xong). */
  plantLink: PlantLink | null
}) {
  const T = useText(DIAGNOSIS_TEXT)
  return (
    <>
      <ResultPageHeader
        description={T.LOOKUP_AT(formatDiagnosisTime(result.createdAt))}
        actions={<ResultAgainAction result={result} uncertainLabel={T.RETAKE} />}
      />
      <ResultDetail
        result={result}
        plantLink={plantLink}
        uncertainLabel={T.RETAKE}
        notes={[T.DISCLAIMER, T.SAVED_TO_HISTORY]}
        photo={
          <ResultPhotoCard>
            <CoverImage
              src={result.processedImageUrl}
              alt={T.RESULT_IMAGE}
              iconSize={56}
              className="aspect-square rounded-lg"
            />
          </ResultPhotoCard>
        }
      />
    </>
  )
}
