"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"
import { ScanSearch } from "lucide-react"

import { CoverImage } from "@/components/ds/cover-image"
import { PageHeader } from "@/components/ds/page-header"
import { ResultStatus } from "@/components/ds/result-status"
import { EmptyState, ErrorState } from "@/components/ds/states"
import { Card } from "@/components/ui/card"
import { useApiRequest } from "@/hooks/use-api-request"
import { diagnosesApi } from "@/lib/api/diagnoses"
import { useAuth } from "@/lib/auth"
import { rememberedResult } from "@/lib/diagnosis/result-cache"
import { DIAGNOSIS_TEXT as T } from "@/lib/diagnosis/text"
import { parsePositiveId, ROUTES } from "@/lib/navigation"
import type { DiagnosisResult } from "@/lib/types/diagnosis"
import type { PlantLink } from "@/lib/types/plants"
import { cn } from "@/lib/utils"

import { SaveToPlant } from "../plants/save-to-plant"

import {
  ResultCards,
  ResultLinkButton,
  resultLinks,
  ResultSkeleton,
} from "./result-cards"

/**
 * Page header của S5: nút quay lại (về trang trước trong app; mở thẳng thì về `/diagnose`),
 * tiêu đề "Kết quả chẩn đoán", hàng nút bên phải khi đã có kết quả (DS2-10). Trang tự vẽ
 * header trong nội dung vì hàng nút phụ thuộc dữ liệu.
 */
export function ResultPageHeader({ actions }: { actions?: React.ReactNode }) {
  return (
    <PageHeader
      title={T.RESULT_TITLE}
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
  const searchParams = useSearchParams()
  const id = parsePositiveId(searchParams.get("id"))
  const { user } = useAuth()
  const remembered = id === null ? undefined : rememberedResult(id, user?.id)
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
 * Bố cục S5 (khuôn Chi tiết, DS 8; design_system/screens/diagnosis.md): lưới 7 + 5. Trái là
 * ảnh vuông (Dương chốt 26/11) dính khi cuộn, tag dạng kết quả ở góc dưới trái ảnh; phải là
 * cụm card kết quả và lưu ý. Hàng nút ở page header: "Lưu vào cây trồng của tôi" (Secondary
 * Brand), "Chẩn đoán lại" (Secondary Gray, chỉ `DISEASE`), Primary theo dạng kết quả. Dưới
 * 768 Primary dính đáy ngay trên dock.
 */
function ResultContent({
  result,
  plantLink,
}: {
  result: DiagnosisResult
  /** Kết quả gắn cây ngay lúc chẩn đoán từ hồ sơ cây (chỉ có khi vừa chẩn đoán xong). */
  plantLink: PlantLink | null
}) {
  const { primary, secondary } = resultLinks(result, T.RETAKE)

  return (
    <>
      <ResultPageHeader
        actions={
          <>
            <SaveToPlant result={result} plantLink={plantLink} />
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
          <CoverImage
            src={result.processedImageUrl}
            alt={T.RESULT_IMAGE}
            iconSize={56}
            className="aspect-square md:max-w-120 lg:max-w-none"
          >
            {/* Đặt trên ảnh chỉ tag có nền riêng (DS 5.3). */}
            <ResultStatus
              resultType={result.resultType}
              className="absolute bottom-3 left-3"
            />
          </CoverImage>
        </div>

        <div className="grid min-w-0 gap-4 lg:col-span-5 lg:gap-6">
          <ResultCards result={result} showMeta />
          <div className="grid gap-1">
            <p className="m-0 type-footnote text-fg-subtlest">{T.DISCLAIMER}</p>
            <p className="m-0 type-footnote text-fg-subtlest">
              {T.SAVED_TO_HISTORY}
            </p>
          </div>
        </div>
      </div>

      {/* BR-21 / C4 12d. Dưới 768: dính đáy ngay trên dock, không bị dock che (DS 6.2). */}
      {primary && (
        <div className="fixed inset-x-4 bottom-[calc(84px+env(safe-area-inset-bottom,0px))] z-10 md:hidden">
          <ResultLinkButton link={primary} size="lg" className="w-full" />
        </div>
      )}
    </>
  )
}
