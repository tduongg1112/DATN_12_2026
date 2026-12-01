"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"
import { History } from "lucide-react"

import { CoverImage } from "@/components/ds/cover-image"
import { PageHeader } from "@/components/ds/page-header"
import { Segmented } from "@/components/ds/segmented"
import { EmptyState, ErrorState } from "@/components/ds/states"
import {
  ResultDetail,
  ResultPhotoCard,
  ResultSkeleton,
} from "@/components/diagnosis/result-cards"
import { Card } from "@/components/ui/card"
import { useApiRequest } from "@/hooks/use-api-request"
import { diagnosesApi } from "@/lib/api/diagnoses"
import { DIAGNOSIS_TEXT, formatDiagnosisTime } from "@/lib/diagnosis/text"
import { HISTORY_TEXT as T } from "@/lib/history/text"
import { parsePositiveId, ROUTES } from "@/lib/navigation"
import type { DiagnosisResult } from "@/lib/types/diagnosis"

/**
 * Page header của S2 (DS 6.5 bản 2.1, DS2-24): nút quay lại (về trang trước trong app, giữ bộ
 * lọc; mở thẳng thì về `/history`), tiêu đề "Chi tiết tra cứu", mô tả "Tra cứu lúc {thời gian}"
 * khi đã có dữ liệu. Không có nút: hàng nút nằm cuối card kết quả.
 */
export function HistoryDetailHeader({ description }: { description?: string }) {
  return (
    <PageHeader
      title={T.DETAIL_TITLE}
      description={description}
      backHref={ROUTES.history}
      backBehavior="history"
    />
  )
}

/**
 * S2 Chi tiết lần tra cứu `/history/detail?id=` (US-03, US-04, US-05; BR-04 → 07). Dữ liệu từ
 * D2; khối kết quả dùng chung với màn kết quả chẩn đoán. Đọc `useSearchParams` nên trang phải
 * bọc `<Suspense>`.
 */
export function HistoryDetailView() {
  const searchParams = useSearchParams()
  const id = parsePositiveId(searchParams.get("id"))
  const request = useApiRequest(
    id === null ? null : `diagnosis:${id}`,
    (signal) => diagnosesApi.get(id ?? 0, signal)
  )
  const data = request.data?.id === id ? request.data : undefined

  // Id sai, lượt đã xoá hoặc của người khác đều là không tìm thấy (OQ-29).
  if (
    id === null ||
    request.error?.status === 404 ||
    request.error?.status === 400
  ) {
    return (
      <>
        <HistoryDetailHeader />
        <Card>
          <EmptyState
            illustration="not-found"
            icon={History}
            message={DIAGNOSIS_TEXT.NOT_FOUND}
            secondaryAction={{ label: T.BACK_TO_HISTORY, href: ROUTES.history }}
          />
        </Card>
      </>
    )
  }
  if (request.error) {
    return (
      <>
        <HistoryDetailHeader />
        <ErrorState message={request.error.message} onRetry={request.reload} />
      </>
    )
  }
  if (!data) {
    return (
      <>
        <HistoryDetailHeader />
        <ResultSkeleton />
      </>
    )
  }
  return <DetailContent key={data.id} result={data} />
}

/**
 * S2 bản 2.1 (design_system/screens/history.md S2; DS2-24, P1 → P5): bố cục dùng chung
 * `ResultDetail` với màn kết quả chẩn đoán. Khác S5: card ảnh có `Segmented` đổi ảnh đã chỉnh /
 * ảnh gốc; nút chính của lượt `UNCERTAIN` là "Chẩn đoán lại" (C4 7c); lưu ý chỉ có câu tham khảo.
 */
function DetailContent({ result }: { result: DiagnosisResult }) {
  return (
    <>
      <HistoryDetailHeader
        description={DIAGNOSIS_TEXT.LOOKUP_AT(formatDiagnosisTime(result.createdAt))}
      />
      <ResultDetail
        result={result}
        uncertainLabel={DIAGNOSIS_TEXT.DIAGNOSE_AGAIN}
        notes={[DIAGNOSIS_TEXT.DISCLAIMER]}
        photo={<PhotoSwitcher result={result} />}
      />
    </>
  )
}

type PhotoKind = "processed" | "original"

/**
 * Card ảnh (P1, P3): ảnh đã chỉnh (mặc định) và ảnh gốc (Bảng 4.6: ảnh gốc chỉ ở CT), vuông
 * bo 8, đổi bằng `Segmented` (DS 7.7) dưới ảnh. Không đặt tag dạng kết quả trên ảnh.
 */
function PhotoSwitcher({ result }: { result: DiagnosisResult }) {
  const [kind, setKind] = React.useState<PhotoKind>("processed")
  const photo =
    kind === "processed"
      ? { label: T.PROCESSED_IMAGE, url: result.processedImageUrl }
      : { label: T.ORIGINAL_IMAGE, url: result.originalImageUrl }

  return (
    <ResultPhotoCard>
      <CoverImage
        src={photo.url}
        alt={photo.label}
        iconSize={56}
        className="aspect-square rounded-md"
      />
      <Segmented<PhotoKind>
        options={[
          { value: "processed", label: T.PROCESSED_IMAGE },
          { value: "original", label: T.ORIGINAL_IMAGE },
        ]}
        value={kind}
        onChange={setKind}
        label={DIAGNOSIS_TEXT.RESULT_IMAGE}
      />
    </ResultPhotoCard>
  )
}
