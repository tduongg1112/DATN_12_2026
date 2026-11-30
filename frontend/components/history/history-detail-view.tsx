"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"
import { History } from "lucide-react"

import { CoverImage } from "@/components/ds/cover-image"
import { InfoList, InfoRow } from "@/components/ds/info-row"
import { PageHeader } from "@/components/ds/page-header"
import { ResultStatus } from "@/components/ds/result-status"
import { Segmented } from "@/components/ds/segmented"
import { EmptyState, ErrorState } from "@/components/ds/states"
import {
  ResultCards,
  ResultLinkButton,
  resultLinks,
  ResultSkeleton,
} from "@/components/diagnosis/result-cards"
import { Card } from "@/components/ui/card"
import { useApiRequest } from "@/hooks/use-api-request"
import { diagnosesApi } from "@/lib/api/diagnoses"
import { DIAGNOSIS_TEXT } from "@/lib/diagnosis/text"
import { formatInfoDateTime } from "@/lib/history/dates"
import { HISTORY_TEXT as T } from "@/lib/history/text"
import { PATHOGEN_GROUP_LABEL } from "@/lib/library/text"
import { parsePositiveId, ROUTES } from "@/lib/navigation"
import type { DiagnosisResult } from "@/lib/types/diagnosis"
import { cn } from "@/lib/utils"

import { SaveToPlant } from "../plants/save-to-plant"

/**
 * Page header của S2: nút quay lại (về trang trước trong app, giữ bộ lọc; mở thẳng thì về
 * `/history`), tiêu đề "Chi tiết tra cứu", hàng nút khi đã có dữ liệu (như diagnosis S5,
 * DS2-10). Trang tự vẽ header trong nội dung vì hàng nút phụ thuộc dữ liệu.
 */
export function HistoryDetailHeader({
  actions,
}: {
  actions?: React.ReactNode
}) {
  return (
    <PageHeader
      title={T.DETAIL_TITLE}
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
 * Bố cục S2 (khuôn Chi tiết, DS 8 "như trang kết quả, cột phải thêm info row"): lưới 7 + 5.
 * Trái là ảnh vuông dính khi cuộn, tag dạng kết quả ở góc dưới trái, segmented đổi ảnh đã
 * chỉnh/ảnh gốc. Phải là card thông tin, cụm card kết quả và lưu ý. Hàng nút ở page header;
 * dưới 768 nút chính dính đáy ngay trên dock.
 */
function DetailContent({ result }: { result: DiagnosisResult }) {
  const disease = result.predictions[0]?.disease ?? null
  const { primary, secondary } = resultLinks(
    result,
    DIAGNOSIS_TEXT.DIAGNOSE_AGAIN
  )
  const rows: { term: string; value: string }[] = [
    { term: T.CROP, value: result.crop.name },
    ...(result.plant ? [{ term: T.PLANT, value: result.plant.name }] : []),
    { term: T.TIME, value: formatInfoDateTime(result.createdAt) },
    ...(result.resultType === "DISEASE" && disease
      ? [
          {
            term: T.PATHOGEN_GROUP,
            value: PATHOGEN_GROUP_LABEL[disease.pathogenGroup],
          },
        ]
      : []),
  ]

  return (
    <>
      <HistoryDetailHeader
        actions={
          <>
            <SaveToPlant result={result} />
            {secondary && (
              <ResultLinkButton link={secondary} variant="secondary-gray" />
            )}
            {primary && (
              <ResultLinkButton link={primary} className="max-md:hidden" />
            )}
          </>
        }
      />

      <div
        className={cn(
          "grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start lg:gap-6",
          // Mobile: chừa chỗ cho nút chính dính đáy (cao 40 + cách 24, `pb-16` theo thang DS 4.1).
          primary && "max-md:pb-16"
        )}
      >
        <div className="min-w-0 lg:sticky lg:top-20 lg:col-span-7">
          <PhotoSwitcher result={result} />
        </div>

        <div className="grid min-w-0 gap-4 lg:col-span-5 lg:gap-6">
          <Card>
            <InfoList>
              {rows.map((row) => (
                <InfoRow key={row.term} label={row.term}>
                  {row.value}
                </InfoRow>
              ))}
            </InfoList>
          </Card>
          <ResultCards result={result} />
          <p className="m-0 type-footnote text-fg-subtlest">
            {DIAGNOSIS_TEXT.DISCLAIMER}
          </p>
        </div>
      </div>

      {/* Dưới 768: dính đáy ngay trên dock, không bị dock che (DS 6.2). */}
      {primary && (
        <div className="fixed inset-x-4 bottom-[calc(84px+env(safe-area-inset-bottom,0px))] z-10 md:hidden">
          <ResultLinkButton link={primary} size="lg" className="w-full" />
        </div>
      )}
    </>
  )
}

type PhotoKind = "processed" | "original"

/**
 * Ảnh đã chỉnh (mặc định) và ảnh gốc (Bảng 4.6: ảnh gốc chỉ ở CT), đổi bằng `Segmented`
 * (DS 7.7) dưới ảnh. Ảnh vuông bo 12, tag dạng kết quả ở góc dưới trái.
 */
function PhotoSwitcher({ result }: { result: DiagnosisResult }) {
  const [kind, setKind] = React.useState<PhotoKind>("processed")
  const photo =
    kind === "processed"
      ? { label: T.PROCESSED_IMAGE, url: result.processedImageUrl }
      : { label: T.ORIGINAL_IMAGE, url: result.originalImageUrl }

  return (
    <div className="grid gap-3 md:max-w-120 lg:max-w-none">
      <CoverImage
        src={photo.url}
        alt={photo.label}
        iconSize={56}
        className="aspect-square"
      >
        {/* Đặt trên ảnh chỉ tag có nền riêng (DS 5.3). */}
        <ResultStatus
          resultType={result.resultType}
          className="absolute bottom-3 left-3"
        />
      </CoverImage>
      <Segmented<PhotoKind>
        options={[
          { value: "processed", label: T.PROCESSED_IMAGE },
          { value: "original", label: T.ORIGINAL_IMAGE },
        ]}
        value={kind}
        onChange={setKind}
        label={DIAGNOSIS_TEXT.RESULT_IMAGE}
      />
    </div>
  )
}
