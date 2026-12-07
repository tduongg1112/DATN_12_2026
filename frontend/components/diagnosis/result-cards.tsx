"use client"

import * as React from "react"
import Link from "next/link"
import { CircleAlert, CircleCheck, CircleHelp } from "lucide-react"

import { ConfidenceMeter } from "@/components/ds/confidence-meter"
import { InfoList, InfoRow } from "@/components/ds/info-row"
import { SeverityPill } from "@/components/ds/severity-pill"
import { Tag } from "@/components/ds/status-tag"
import { Button } from "@/components/ui/button"
import { Card, CardBand, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useFitsViewport } from "@/hooks/use-fits-viewport"
import {
  DIAGNOSIS_TEXT,
  formatPercent,
  RESULT_STATUS_DISPLAY,
  RETAKE_TIPS,
  textLines,
  type DiagnosisText,
} from "@/lib/diagnosis/text"
import { formatInfoDateTime } from "@/lib/history/dates"
import { HISTORY_TEXT } from "@/lib/history/text"
import { useText } from "@/lib/i18n"
import { PATHOGEN_GROUP_LABEL } from "@/lib/library/text"
import { diagnoseHref, diseaseDetailHref } from "@/lib/navigation"
import { PLANTS_TEXT } from "@/lib/plants/text"
import type {
  DiagnosisPrediction,
  DiagnosisResult,
  ResultType,
} from "@/lib/types/diagnosis"
import type { PlantLink } from "@/lib/types/plants"
import { cn } from "@/lib/utils"

import { SaveToPlant } from "../plants/save-to-plant"

/** Hiện tối đa 4 dòng đầu của triệu chứng (design_system/screens/diagnosis.md S5). */
const SYMPTOM_LINES = 4

const BAND_ICON: Record<
  ResultType,
  React.ComponentType<{ "aria-hidden"?: boolean }>
> = {
  DISEASE: CircleAlert,
  HEALTHY: CircleCheck,
  UNCERTAIN: CircleHelp,
}

export interface ResultLink {
  label: string
  href: string
}

/**
 * Nút của màn kết quả. `DISEASE`: "Xem chi tiết bệnh" (khi mở được) + "Chẩn đoán lại".
 * Còn lại một nút chính: màn kết quả chẩn đoán dùng "Chụp lại" cho `UNCERTAIN` (C4 12d);
 * lịch sử dùng "Chẩn đoán lại" (C4 7c). `T` là bản chữ theo ngôn ngữ đang dùng.
 */
export function resultLinks(
  result: DiagnosisResult,
  uncertainLabel: string,
  T: DiagnosisText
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
 * Bố cục kết quả dùng chung cho màn kết quả chẩn đoán (diagnosis S5) và chi tiết tra cứu
 * (history S2), bản 2.1 (DS 8; DS2-24; P1 → P5; hình `04-chi-tiet-tra-cuu.png`):
 * - **Từ 1024, lưới 7 + 5.** Trái: card ảnh (`photo`) rồi các card đọc dài (tiêu đề L2, chữ
 *   `type-body-lg`). Phải: card kết quả nổi bật kiểu A (dải đầu theo dạng kết quả, hàng nút
 *   cuối card theo P4), card các khả năng (L3), card "Thông tin lượt tra cứu" (L3), lưu ý.
 *   Cột phải dính khi cuộn **chỉ khi vừa khung nhìn** (Dương chốt 30/11, R2a); cao hơn thì cuộn
 *   bình thường để không che phần cuối.
 * - **Dưới 1024**, một cột: ảnh → card kết quả → các khả năng → card đọc dài → thông tin →
 *   lưu ý (hai cột dùng `display: contents` + `order`, không vẽ hai lần). Dưới 768 nút chính
 *   dính đáy ngay trên dock và không lặp trong card.
 */
export function ResultDetail({
  result,
  photo,
  uncertainLabel,
  notes,
  plantLink = null,
}: {
  result: DiagnosisResult
  /** Card ảnh của màn (ảnh vuông, P1). */
  photo: React.ReactNode
  /** Nút chính của lượt `UNCERTAIN`: "Chụp lại" (S5) hoặc "Chẩn đoán lại" (lịch sử). */
  uncertainLabel: string
  /** Lưu ý cuối cột phải, `type-footnote text-fg-subtlest`. */
  notes: string[]
  /** Kết quả gắn cây ngay lúc chẩn đoán từ hồ sơ cây (chỉ có khi vừa chẩn đoán xong). */
  plantLink?: PlantLink | null
}) {
  const T = useText(DIAGNOSIS_TEXT)
  const { primary, secondary } = resultLinks(result, uncertainLabel, T)
  const [rightRef, sticky] = useFitsViewport<HTMLDivElement>()
  const reading = readingCards(result, T)
  const possibilities = possibilitiesCard(result, T)

  return (
    <>
      <div
        className={cn(
          "grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start lg:gap-6",
          // Dưới 768: các card nối nhau bằng seam (bộ mobile 03, DS2-33): khe bằng `--seam-h`,
          // card đầu (ảnh) có notch, các card sau gắn `seam-before` (styles/mobile.css).
          "max-md:gap-(--seam-h)",
          // Mobile: chừa chỗ cho nút chính dính đáy (cao 40 + cách 24, `pb-16` theo thang DS 4.1).
          primary && "max-md:pb-16"
        )}
      >
        <div className="max-lg:contents lg:col-span-7 lg:grid lg:min-w-0 lg:gap-6">
          <div className="min-w-0 max-lg:order-1">{photo}</div>
          {reading.map((card) => (
            <div key={card.key} className="seam-before min-w-0 max-lg:order-4">
              {card.node}
            </div>
          ))}
        </div>

        <div
          ref={rightRef}
          className={cn(
            "max-lg:contents lg:col-span-5 lg:grid lg:min-w-0 lg:gap-6",
            sticky && "lg:sticky lg:top-[calc(var(--size-topbar)+24px)]"
          )}
        >
          <ResultSummaryCard
            result={result}
            primary={primary}
            secondary={secondary}
            plantLink={plantLink}
            className="seam-before max-lg:order-2"
          />
          {possibilities && (
            <div className="seam-before min-w-0 max-lg:order-3">
              {possibilities}
            </div>
          )}
          <LookupInfoCard
            result={result}
            className="seam-before max-lg:order-5"
          />
          <div className="grid gap-1 max-lg:order-6">
            {notes.map((note) => (
              <p key={note} className="m-0 type-footnote text-fg-subtlest">
                {note}
              </p>
            ))}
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

/**
 * Card kết quả, nổi bật kiểu A (DS 7.8 bản 2.1): dải đầu theo tone của dạng kết quả (chữ của
 * `ResultStatus`, bên phải "Kết quả chẩn đoán"; P3 chấp nhận "Cây khoẻ mạnh" hai lần), thân
 * cách nhau 20, cuối card là đường chia và hàng nút (P4).
 */
function ResultSummaryCard({
  result,
  primary,
  secondary,
  plantLink,
  className,
}: {
  result: DiagnosisResult
  primary: ResultLink | null
  secondary: ResultLink | null
  plantLink: PlantLink | null
  className?: string
}) {
  const T = useText(DIAGNOSIS_TEXT)
  const plants = useText(PLANTS_TEXT)
  const retakeTips = useText(RETAKE_TIPS)
  const status = useText(RESULT_STATUS_DISPLAY)[result.resultType]
  const top = result.predictions[0]
  const disease = top?.disease ?? null
  const Icon = BAND_ICON[result.resultType]
  const cropTag = <Tag>{result.crop.name}</Tag>

  let body: React.ReactNode
  if (result.resultType === "DISEASE" && top && disease) {
    body = (
      <>
        <div className="grid gap-1">
          <p className="m-0 type-body text-fg-subtle">{T.LIKELY}</p>
          <h2 className="m-0 type-h2 font-bold text-fg">{disease.name}</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {cropTag}
          <SeverityPill severity={disease.severity} />
        </div>
        <ConfidenceMeter value={top.probability} label={T.CONFIDENCE} />
        {disease.summary && (
          <p className="m-0 type-body-lg text-fg">{disease.summary}</p>
        )}
      </>
    )
  } else if (result.resultType === "HEALTHY" && top) {
    body = (
      <>
        <h2 className="m-0 type-h2 font-bold text-fg">{T.HEALTHY_TITLE}</h2>
        <div className="flex flex-wrap gap-2">{cropTag}</div>
        <ConfidenceMeter value={top.probability} label={T.CONFIDENCE} />
      </>
    )
  } else {
    body = (
      <>
        <h2 className="m-0 type-h2 font-bold text-fg">{T.UNCERTAIN_TITLE}</h2>
        <div className="flex flex-wrap gap-2">{cropTag}</div>
        <BulletList items={retakeTips} />
      </>
    )
  }

  return (
    <Card className={cn("min-w-0 gap-5", className)}>
      <CardBand
        tone={status.tone}
        icon={<Icon aria-hidden />}
        aside={T.RESULT_TITLE}
      >
        {status.label}
      </CardBand>
      {body}
      {/* Hàng nút (P4): Primary L rộng hết, rồi nút phụ. Hai nút phụ chia đôi khi khung đủ rộng
          (`@container`, từ 384), hẹp hơn thì xếp dọc để chữ không tràn. Dưới 768 nút chính dính
          đáy, không lặp ở đây. */}
      <div className="@container grid gap-2 border-t border-line-subtlest pt-4">
        {primary && (
          <ResultLinkButton
            link={primary}
            size="lg"
            className="w-full max-md:hidden"
          />
        )}
        {secondary ? (
          <div className="grid grid-cols-1 gap-2 @sm:grid-cols-2">
            <SaveToPlant
              result={result}
              plantLink={plantLink}
              label={plants.SAVE_TO_PLANT_SHORT}
              size="lg"
              className="w-full"
            />
            <ResultLinkButton
              link={secondary}
              variant="secondary-gray"
              size="lg"
              className="w-full"
            />
          </div>
        ) : (
          <SaveToPlant
            result={result}
            plantLink={plantLink}
            size="lg"
            className="w-full"
          />
        )}
      </div>
    </Card>
  )
}

/**
 * Card các khả năng (L3): `DISEASE`, `HEALTHY` là "Các khả năng khác" (hạng 2–3, không có thì
 * ẩn card); `UNCERTAIN` là "Các khả năng để tham khảo" (mọi dự đoán, kèm dòng "Chỉ để tham
 * khảo, chưa phải kết luận.", BR-17). Mỗi dòng: tên, % đậm, thanh mảnh cao 6 (DS 7.16).
 */
function possibilitiesCard(
  result: DiagnosisResult,
  T: DiagnosisText
): React.ReactNode {
  const uncertain = result.resultType === "UNCERTAIN"
  const items = uncertain ? result.predictions : result.predictions.slice(1)
  if (items.length === 0) return null
  return (
    <Card className="min-w-0">
      <CardTitle level="subsection">
        {uncertain ? T.REFERENCE_POSSIBILITIES : T.OTHER_POSSIBILITIES}
      </CardTitle>
      <PredictionList items={items} />
      {uncertain && (
        <p className="m-0 type-footnote text-fg-subtlest">{T.REFERENCE_ONLY}</p>
      )}
    </Card>
  )
}

/**
 * Card đọc dài ở cột trái (tiêu đề L2, chữ `type-body-lg`): `DISEASE` có "Triệu chứng" (tối đa
 * 4 dòng đầu) và "Hướng xử lý" (danh sách đánh số); `HEALTHY` có "Gợi ý chăm sóc phòng bệnh"
 * (trống thì ẩn); `UNCERTAIN` không có.
 */
function readingCards(
  result: DiagnosisResult,
  T: DiagnosisText
): { key: string; node: React.ReactNode }[] {
  const disease = result.predictions[0]?.disease ?? null
  if (result.resultType === "DISEASE" && disease) {
    const symptoms = textLines(disease.symptoms).slice(0, SYMPTOM_LINES)
    const treatment = textLines(disease.treatment)
    const cards: { key: string; node: React.ReactNode }[] = []
    if (symptoms.length > 0) {
      cards.push({
        key: "symptoms",
        node: (
          <Card>
            <CardTitle level="section">{T.SYMPTOMS}</CardTitle>
            <BulletList items={symptoms} />
          </Card>
        ),
      })
    }
    if (treatment.length > 0) {
      cards.push({
        key: "treatment",
        node: (
          <Card>
            <CardTitle level="section">{T.TREATMENT}</CardTitle>
            <NumberedList items={treatment} />
          </Card>
        ),
      })
    }
    return cards
  }
  if (result.resultType === "HEALTHY" && result.crop.careGuide) {
    return [
      {
        key: "care",
        node: (
          <Card>
            <CardTitle level="section">{T.CARE_GUIDE}</CardTitle>
            <p className="m-0 type-body-lg whitespace-pre-line text-fg">
              {result.crop.careGuide}
            </p>
          </Card>
        ),
      },
    ]
  }
  return []
}

/**
 * Card "Thông tin lượt tra cứu" (L3, info row DS 7.9 bản 2.1; Bảng 4.6): "Loại cây", "Tên cây"
 * (chỉ khi lượt đã gắn cây; giữ nhãn Bảng 4.6, P5), "Thời gian tra cứu" (`dd/MM/yyyy HH:mm`),
 * với `DISEASE` thêm "Nhóm tác nhân". Nhãn dùng chung với lịch sử (OQ-44).
 */
function LookupInfoCard({
  result,
  className,
}: {
  result: DiagnosisResult
  className?: string
}) {
  const T = useText(DIAGNOSIS_TEXT)
  const H = useText(HISTORY_TEXT)
  const pathogenGroup = useText(PATHOGEN_GROUP_LABEL)
  const disease = result.predictions[0]?.disease ?? null
  const rows: { term: string; value: string }[] = [
    { term: H.CROP, value: result.crop.name },
    ...(result.plant ? [{ term: H.PLANT, value: result.plant.name }] : []),
    { term: H.TIME, value: formatInfoDateTime(result.createdAt) },
    ...(result.resultType === "DISEASE" && disease
      ? [
          {
            term: H.PATHOGEN_GROUP,
            value: pathogenGroup[disease.pathogenGroup],
          },
        ]
      : []),
  ]
  return (
    <Card className={cn("min-w-0 gap-2", className)}>
      <CardTitle level="subsection">{T.LOOKUP_INFO}</CardTitle>
      <InfoList>
        {rows.map((row) => (
          <InfoRow key={row.term} label={row.term}>
            {row.value}
          </InfoRow>
        ))}
      </InfoList>
    </Card>
  )
}

/**
 * Danh sách dự đoán: tên bệnh hoặc "Cây khoẻ mạnh" bên trái, phần trăm đậm bên phải, thanh
 * mảnh cao 6 (rãnh `bg-neutral`, phần đầy `bg-indicator-neutral`; trang trí, số đã đủ nghĩa).
 */
function PredictionList({ items }: { items: DiagnosisPrediction[] }) {
  const T = useText(DIAGNOSIS_TEXT)
  return (
    <ul className="m-0 grid list-none gap-3 p-0">
      {items.map((p) => {
        const percent = formatPercent(p.probability)
        return (
          <li key={p.rank} className="grid gap-2">
            <div className="flex items-baseline justify-between gap-4">
              <span className="min-w-0 type-body text-fg">
                {p.disease?.name ?? T.HEALTHY_TITLE}
              </span>
              <span className="shrink-0 type-body font-bold text-fg tabular-nums">
                {percent}
              </span>
            </div>
            <div
              aria-hidden
              className="h-1.5 overflow-hidden rounded-full bg-neutral"
            >
              <span
                className="block h-full rounded-full bg-indicator-neutral"
                style={{ width: percent }}
              />
            </div>
          </li>
        )
      })}
    </ul>
  )
}

/** Danh sách chấm `type-body-lg` (triệu chứng, hướng dẫn chụp lại). */
function BulletList({ items }: { items: readonly string[] }) {
  return (
    <ul className="m-0 grid list-disc gap-2 pl-5 type-body-lg text-fg marker:text-fg-subtlest">
      {items.map((line, i) => (
        <li key={i}>{line}</li>
      ))}
    </ul>
  )
}

/**
 * Danh sách đánh số ("Hướng xử lý", bản 2.1): số trong ô tròn 28 nền `bg-neutral`, chữ
 * `type-body-lg`, các mục cách nhau 16. Dùng chung với "Bệnh đang mắc" ở chi tiết cây.
 */
export function NumberedList({ items }: { items: string[] }) {
  return (
    <ol className="m-0 grid list-none gap-4 p-0">
      {items.map((line, i) => (
        <li key={i} className="flex items-start gap-3">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-neutral type-footnote font-bold text-fg tabular-nums">
            {i + 1}
          </span>
          <span className="min-w-0 type-body-lg text-fg">{line}</span>
        </li>
      ))}
    </ol>
  )
}

/**
 * Card ảnh của màn kết quả (P1, P2): padding 16, ảnh vuông bo 8; không đặt tag dạng kết quả
 * trên ảnh (P3) và không có gợi ý phóng to. Tablet (768–1023) tối đa 480, căn trái.
 */
/** Card ảnh của màn kết quả. Dưới 768 là card đầu cụm nên có notch (bộ mobile 03, DS2-33). */
export function ResultPhotoCard({ children }: { children: React.ReactNode }) {
  return (
    <Card className="card-notch gap-3 p-4 md:max-w-128 md:p-4 lg:max-w-none">
      {children}
    </Card>
  )
}

/**
 * Khung chờ đúng hình (DS 7.15) của bố cục kết quả 7 + 5: card ảnh vuông bên trái; card kết
 * quả (dải đầu, tiêu đề, tag, hộp độ tin cậy) và card các khả năng bên phải. Dùng chung với
 * chi tiết lịch sử.
 */
export function ResultSkeleton() {
  const T = useText(DIAGNOSIS_TEXT)
  return (
    <div
      role="status"
      aria-live="polite"
      className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start lg:gap-6"
    >
      <span className="sr-only">{T.LOADING}</span>
      <div className="lg:col-span-7">
        <ResultPhotoCard>
          <Skeleton className="aspect-square rounded-md" />
        </ResultPhotoCard>
      </div>
      <div className="grid gap-4 lg:col-span-5 lg:gap-6">
        <Card className="gap-5">
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-20 rounded-md" />
        </Card>
        <Card className="gap-3">
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-12" />
        </Card>
      </div>
    </div>
  )
}
