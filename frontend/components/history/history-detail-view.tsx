"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"
import { History } from "lucide-react"

import { CoverImage } from "@/components/ds/cover-image"
import { PageHeader } from "@/components/ds/page-header"
import { Segmented } from "@/components/ds/segmented"
import { EmptyState, ErrorState } from "@/components/ds/states"
import {
  ResultAgainAction,
  ResultDetail,
  ResultPhotoCard,
  ResultSkeleton,
} from "@/components/diagnosis/result-cards"
import { UserPageShell } from "@/components/layout/page-shells"
import { Card } from "@/components/ui/card"
import { useApiRequest } from "@/hooks/use-api-request"
import { diagnosesApi } from "@/lib/api/diagnoses"
import { DIAGNOSIS_TEXT, formatDiagnosisTime } from "@/lib/diagnosis/text"
import { HISTORY_TEXT } from "@/lib/history/text"
import { useDocumentTitle, useText } from "@/lib/i18n"
import { parsePositiveId, ROUTES } from "@/lib/navigation"
import type { DiagnosisResult } from "@/lib/types/diagnosis"

/**
 * Khung trang S2 (client, để đổi theo ngôn ngữ): tiêu đề tab trình duyệt (`useDocumentTitle`) và
 * dữ liệu breadcrumb "Lịch sử tra cứu › Chi tiết tra cứu" (khung v4 không vẽ breadcrumb, DS4-08;
 * màn dùng nút quay lại ở hàng tiêu đề).
 */
export function HistoryDetailShell({
  children,
}: {
  children: React.ReactNode
}) {
  const T = useText(HISTORY_TEXT)
  useDocumentTitle(T.DETAIL_TITLE)
  return (
    <UserPageShell
      breadcrumb={[
        { label: T.PAGE_TITLE, href: ROUTES.history },
        { label: T.DETAIL_TITLE },
      ]}
    >
      {children}
    </UserPageShell>
  )
}

/**
 * Hàng tiêu đề của S2 (v4 Figma U4b; DS3-07): nút quay lại tròn (về trang trước trong app, giữ bộ
 * lọc; mở thẳng thì về `/history`), tiêu đề "Chi tiết tra cứu", mô tả "Tra cứu lúc {thời gian}"
 * khi đã có dữ liệu; bên phải là "Chẩn đoán lại" (nút viền) khi dạng kết quả có nút này.
 */
export function HistoryDetailHeader({
  description,
  actions,
}: {
  description?: string
  /** "Chẩn đoán lại" (DS3-07, `ResultAgainAction`) khi đã có dữ liệu. */
  actions?: React.ReactNode
}) {
  const T = useText(HISTORY_TEXT)
  return (
    <PageHeader
      title={T.DETAIL_TITLE}
      description={description}
      backHref={ROUTES.history}
      backBehavior="history"
      actions={actions}
    />
  )
}

/**
 * S2 Chi tiết lần tra cứu `/history/detail?id=` (US-03, US-04, US-05; BR-04 → 07). Dữ liệu từ
 * D2; khối kết quả dùng chung với màn kết quả chẩn đoán. Đọc `useSearchParams` nên trang phải
 * bọc `<Suspense>`.
 */
export function HistoryDetailView() {
  const T = useText(HISTORY_TEXT)
  const D = useText(DIAGNOSIS_TEXT)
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
            message={D.NOT_FOUND}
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
 * S2 bản v4 (design_system/screens/history.md S2; Figma U4b; P1 → P5): bố cục dùng chung
 * `ResultDetail` với màn kết quả chẩn đoán (thẻ Moss cho khối kết quả, thẻ sáng cho phần còn lại;
 * do nhóm `diagnosis` dựng). Khác S5: thẻ ảnh có `Segmented` đổi ảnh đã chỉnh / ảnh gốc; nút
 * chính của lượt `UNCERTAIN` là "Chẩn đoán lại" (C4 7c); lưu ý chỉ có câu tham khảo.
 */
function DetailContent({ result }: { result: DiagnosisResult }) {
  const D = useText(DIAGNOSIS_TEXT)
  return (
    <>
      <HistoryDetailHeader
        description={D.LOOKUP_AT(formatDiagnosisTime(result.createdAt))}
        actions={
          <ResultAgainAction
            result={result}
            uncertainLabel={D.DIAGNOSE_AGAIN}
          />
        }
      />
      <ResultDetail
        result={result}
        uncertainLabel={D.DIAGNOSE_AGAIN}
        notes={[D.DISCLAIMER]}
        photo={<PhotoSwitcher result={result} />}
      />
    </>
  )
}

type PhotoKind = "processed" | "original"

/**
 * Thẻ ảnh (P1, P3; v4 Figma U4b): ảnh đã chỉnh (mặc định) và ảnh gốc (Bảng 4.6: ảnh gốc chỉ ở
 * CT), bo 20; dưới 1024 vuông, từ 1024 dọc 4:5 như U4b. Đổi ảnh bằng `Segmented` (DS 7.7) căn
 * trái dưới ảnh, cách 12. Không đặt tag dạng kết quả trên ảnh. Khung thẻ do `ResultPhotoCard`.
 */
function PhotoSwitcher({ result }: { result: DiagnosisResult }) {
  const T = useText(HISTORY_TEXT)
  const D = useText(DIAGNOSIS_TEXT)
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
        className="aspect-square rounded-lg lg:aspect-[4/5]"
      />
      <Segmented<PhotoKind>
        options={[
          { value: "processed", label: T.PROCESSED_IMAGE },
          { value: "original", label: T.ORIGINAL_IMAGE },
        ]}
        value={kind}
        onChange={setKind}
        label={D.RESULT_IMAGE}
      />
    </ResultPhotoCard>
  )
}
