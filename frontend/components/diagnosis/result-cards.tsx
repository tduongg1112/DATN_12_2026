import * as React from "react"
import Link from "next/link"

import { ConfidenceMeter } from "@/components/ds/confidence-meter"
import { SeverityPill } from "@/components/ds/severity-pill"
import { Button } from "@/components/ui/button"
import { Card, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  DIAGNOSIS_TEXT as T,
  formatDiagnosisTime,
  formatPercent,
  RETAKE_TIPS,
  textLines,
} from "@/lib/diagnosis/text"
import { diagnoseHref, diseaseDetailHref } from "@/lib/navigation"
import type {
  DiagnosisPrediction,
  DiagnosisResult,
} from "@/lib/types/diagnosis"

/** Hiện tối đa 4 dòng đầu của triệu chứng (design_system/screens/diagnosis.md S5). */
const SYMPTOM_LINES = 4

export interface ResultLink {
  label: string
  href: string
}

/**
 * Cụm card nội dung theo dạng kết quả (Bảng 4.4; design_system/screens/diagnosis.md S5):
 * card kết quả (tên `type-h3`, thanh độ tin cậy DS 7.16, "Các khả năng khác") rồi các card
 * nội dung. Dùng chung cho màn kết quả chẩn đoán và chi tiết lịch sử tra cứu (history S2).
 * Tag dạng kết quả nằm trên ảnh, không lặp ở đây (Dương chốt 26/11).
 * `showMeta`: thêm dòng "loại cây · thời gian" dưới tên (màn kết quả; lịch sử có info row).
 */
export function ResultCards({
  result,
  showMeta = false,
}: {
  result: DiagnosisResult
  showMeta?: boolean
}) {
  const [top, ...others] = result.predictions
  const disease = top?.disease ?? null
  const meta = showMeta && (
    <p className="m-0 type-footnote text-fg-subtlest">
      {result.crop.name} · {formatDiagnosisTime(result.createdAt)}
    </p>
  )
  const othersSection = others.length > 0 && (
    <section className="grid gap-2 border-t border-line-subtlest pt-4">
      <h3 className="m-0 type-body font-medium text-fg">
        {T.OTHER_POSSIBILITIES}
      </h3>
      <PredictionList items={others} />
    </section>
  )

  let cards: React.ReactNode[]
  if (result.resultType === "DISEASE" && top && disease) {
    const symptoms = textLines(disease.symptoms).slice(0, SYMPTOM_LINES)
    const treatment = textLines(disease.treatment)
    cards = [
      <Card key="main">
        <div className="grid gap-1">
          <p className="m-0 type-body text-fg-subtle">{T.LIKELY}</p>
          <h2 className="m-0 type-h3 text-fg">{disease.name}</h2>
          {meta}
        </div>
        <SeverityPill severity={disease.severity} className="self-start" />
        <ConfidenceMeter value={top.probability} label={T.CONFIDENCE} />
        {disease.summary && (
          <p className="m-0 type-body text-fg">{disease.summary}</p>
        )}
        {othersSection}
      </Card>,
      symptoms.length > 0 && (
        <Card key="symptoms">
          <CardTitle>{T.SYMPTOMS}</CardTitle>
          <BulletList items={symptoms} />
        </Card>
      ),
      treatment.length > 0 && (
        <Card key="treatment">
          <CardTitle>{T.TREATMENT}</CardTitle>
          <NumberedList items={treatment} />
        </Card>
      ),
    ]
  } else if (result.resultType === "HEALTHY" && top) {
    cards = [
      <Card key="main">
        <div className="grid gap-1">
          <h2 className="m-0 type-h3 text-fg">{T.HEALTHY_TITLE}</h2>
          {meta}
        </div>
        <ConfidenceMeter value={top.probability} label={T.CONFIDENCE} />
        {othersSection}
      </Card>,
      result.crop.careGuide && (
        <Card key="care">
          <CardTitle>{T.CARE_GUIDE}</CardTitle>
          <p className="m-0 type-body whitespace-pre-line text-fg">
            {result.crop.careGuide}
          </p>
        </Card>
      ),
    ]
  } else {
    cards = [
      <Card key="main">
        <div className="grid gap-1">
          <h2 className="m-0 type-h3 text-fg">{T.UNCERTAIN_TITLE}</h2>
          {meta}
        </div>
        <BulletList items={RETAKE_TIPS} />
      </Card>,
      <Card key="reference">
        <CardTitle>{T.REFERENCE_POSSIBILITIES}</CardTitle>
        <PredictionList items={result.predictions} />
        <p className="m-0 type-footnote text-fg-subtlest">{T.REFERENCE_ONLY}</p>
      </Card>,
    ]
  }

  return <div className="grid min-w-0 gap-4 lg:gap-6">{cards}</div>
}

/**
 * Nút của màn kết quả. `DISEASE`: "Xem chi tiết bệnh" (khi mở được) + "Chẩn đoán lại".
 * Còn lại một nút chính: màn kết quả chẩn đoán dùng "Chụp lại" cho `UNCERTAIN` (C4 12d);
 * lịch sử dùng "Chẩn đoán lại" (C4 7c).
 */
export function resultLinks(
  result: DiagnosisResult,
  uncertainLabel: string
): { primary: ResultLink | null; secondary: ResultLink | null } {
  const again = diagnoseHref(result.crop.id)
  const disease = result.predictions[0]?.disease ?? null
  if (result.resultType === "DISEASE" && disease) {
    return {
      primary: disease.detailAvailable
        ? { label: T.VIEW_DISEASE, href: diseaseDetailHref(disease.id) }
        : null,
      secondary: { label: T.DIAGNOSE_AGAIN, href: again },
    }
  }
  return {
    primary: {
      label:
        result.resultType === "UNCERTAIN" ? uncertainLabel : T.DIAGNOSE_AGAIN,
      href: again,
    },
    secondary: null,
  }
}

/** Nút liên kết dùng ở hàng nút kết quả (Next `Link`). */
export function ResultLinkButton({
  link,
  variant,
  size,
  className,
}: {
  link: ResultLink
  variant?: "primary" | "secondary-gray"
  size?: "md" | "lg"
  className?: string
}) {
  return (
    <Button
      variant={variant}
      size={size}
      className={className}
      nativeButton={false}
      render={<Link href={link.href} />}
    >
      {link.label}
    </Button>
  )
}

/**
 * Hàng nút cuối cột kết quả, **chỉ còn chi tiết lịch sử dùng** cho tới U2 `history` (màn kết
 * quả chẩn đoán đã đưa nút lên page header, DS2-10). Dưới 768 nút chính dính đáy ngay trên
 * dock, không bị dock che.
 */
export function ResultActions({
  primary,
  secondary,
}: {
  primary: ResultLink | null
  secondary: ResultLink | null
}) {
  return (
    <div className="grid gap-3 md:flex md:flex-wrap md:gap-2">
      {primary && (
        <div className="fixed inset-x-4 bottom-[calc(84px+env(safe-area-inset-bottom,0px))] z-10 md:static">
          <ResultLinkButton link={primary} className="w-full md:w-auto" />
        </div>
      )}
      {secondary && (
        <ResultLinkButton link={secondary} variant="secondary-gray" />
      )}
    </div>
  )
}

/** Danh sách dự đoán: tên bệnh hoặc "Cây khoẻ mạnh" bên trái, phần trăm bên phải. */
function PredictionList({ items }: { items: DiagnosisPrediction[] }) {
  return (
    <ul className="m-0 grid list-none gap-2 p-0">
      {items.map((p) => (
        <li key={p.rank} className="flex items-baseline justify-between gap-4">
          <span className="min-w-0 type-body text-fg">
            {p.disease?.name ?? T.HEALTHY_TITLE}
          </span>
          <span className="shrink-0 type-body font-medium text-fg tabular-nums">
            {formatPercent(p.probability)}
          </span>
        </li>
      ))}
    </ul>
  )
}

/** Danh sách chấm `type-body` (triệu chứng, hướng dẫn chụp lại). */
function BulletList({ items }: { items: readonly string[] }) {
  return (
    <ul className="m-0 grid list-disc gap-2 pl-5 type-body text-fg marker:text-fg-subtlest">
      {items.map((line, i) => (
        <li key={i}>{line}</li>
      ))}
    </ul>
  )
}

/**
 * Danh sách đánh số (DS 8, "Hướng xử lý"): số trong ô tròn 24 nền `bg-neutral`, các mục cách
 * nhau bằng đường liền `border-line-subtlest`.
 */
function NumberedList({ items }: { items: string[] }) {
  return (
    <ol className="m-0 grid list-none p-0">
      {items.map((line, i) => (
        <li
          key={i}
          className="flex items-start gap-3 border-t border-line-subtlest py-3 first:border-t-0 first:pt-0 last:pb-0"
        >
          <span className="grid size-6 shrink-0 place-items-center rounded-full bg-neutral type-footnote font-medium text-fg tabular-nums">
            {i + 1}
          </span>
          <span className="min-w-0 pt-px type-body text-fg">{line}</span>
        </li>
      ))}
    </ol>
  )
}

/**
 * Khung chờ đúng hình (DS 7.15): ảnh vuông 7 cột; card kết quả (tiêu đề, dòng meta, thanh)
 * và một card nội dung 5 cột. Dùng chung với chi tiết lịch sử.
 */
export function ResultSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start lg:gap-6"
    >
      <span className="sr-only">Đang tải</span>
      <Skeleton className="aspect-square rounded-xl md:max-w-120 lg:col-span-7 lg:max-w-none" />
      <div className="grid gap-4 lg:col-span-5 lg:gap-6">
        <Card className="gap-3">
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="mt-2 h-2 w-full rounded-full" />
        </Card>
        <Card className="gap-3">
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-20" />
        </Card>
      </div>
    </div>
  )
}
