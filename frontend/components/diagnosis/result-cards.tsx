"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRight, Camera, Info } from "lucide-react"

import { ConfidenceMeter } from "@/components/ds/confidence-meter"
import { InfoList, InfoRow } from "@/components/ds/info-row"
import { ResultStatus } from "@/components/ds/result-status"
import { SeverityPill } from "@/components/ds/severity-pill"
import { Button } from "@/components/ui/button"
import { Card, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useFitsViewport } from "@/hooks/use-fits-viewport"
import {
  DIAGNOSIS_TEXT,
  formatPercent,
  RETAKE_TIPS,
  textLines,
  type DiagnosisText,
} from "@/lib/diagnosis/text"
import { formatInfoDateTime } from "@/lib/history/dates"
import { HISTORY_TEXT } from "@/lib/history/text"
import { useText } from "@/lib/i18n"
import { PATHOGEN_GROUP_LABEL } from "@/lib/library/text"
import { diagnoseHref, diseaseDetailHref } from "@/lib/navigation"
import type {
  DiagnosisPrediction,
  DiagnosisResult,
} from "@/lib/types/diagnosis"
import type { PlantLink } from "@/lib/types/plants"
import { cn } from "@/lib/utils"

import { SaveToPlant } from "../plants/save-to-plant"

/** Hiện tối đa 4 dòng đầu của triệu chứng (design_system/screens/diagnosis.md S5). */
const SYMPTOM_LINES = 4

export interface ResultLink {
  label: string
  href: string
  /** `disease`: mũi tên sau chữ; `again`: icon máy ảnh trước chữ (Figma v3 U3). */
  kind: "disease" | "again"
}

/**
 * Nút của màn kết quả (v3, DS3-07, Figma U3, U3b, U3c):
 * - `again`: "Chẩn đoán lại" ở hàng tiêu đề trang (`DISEASE`, `HEALTHY`; `UNCERTAIN` ở lịch sử).
 * - `primary`: nút chính trong card kết quả (dưới 768 dính đáy). `DISEASE`: "Xem chi tiết bệnh"
 *   (khi mở được); `UNCERTAIN` ở màn kết quả chẩn đoán: "Chụp lại" (C4 12d); `HEALTHY`: không có.
 * `uncertainLabel`: màn kết quả chẩn đoán truyền "Chụp lại", lịch sử truyền "Chẩn đoán lại"
 * (C4 7c). `T` là bản chữ theo ngôn ngữ đang dùng.
 */
export function resultLinks(
  result: DiagnosisResult,
  uncertainLabel: string,
  T: DiagnosisText
): { primary: ResultLink | null; again: ResultLink | null } {
  const href = diagnoseHref(result.crop.id)
  const again: ResultLink = { label: T.DIAGNOSE_AGAIN, href, kind: "again" }
  const disease = result.predictions[0]?.disease ?? null
  if (result.resultType === "DISEASE" && disease) {
    return {
      primary: disease.detailAvailable
        ? {
            label: T.VIEW_DISEASE,
            href: diseaseDetailHref(disease.id),
            kind: "disease",
          }
        : null,
      again,
    }
  }
  if (result.resultType === "UNCERTAIN" && uncertainLabel !== T.DIAGNOSE_AGAIN) {
    return { primary: { label: uncertainLabel, href, kind: "again" }, again: null }
  }
  return { primary: null, again }
}

/** Nút liên kết của màn kết quả (Next `Link`), icon theo `kind`. */
export function ResultLinkButton({
  link,
  variant,
  size,
  className,
}: {
  link: ResultLink
  variant?: "primary" | "accent" | "tertiary-gray"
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
      {link.kind === "again" && <Camera aria-hidden />}
      {link.label}
      {link.kind === "disease" && <ArrowRight aria-hidden />}
    </Button>
  )
}

/**
 * Nút "Chẩn đoán lại" ở hàng tiêu đề trang của kết quả chẩn đoán và chi tiết tra cứu (DS3-07):
 * Tertiary Gray (trắng có viền) với icon máy ảnh. Trả `null` khi dạng kết quả không có nút này.
 */
export function ResultAgainAction({
  result,
  uncertainLabel,
}: {
  result: DiagnosisResult
  uncertainLabel: string
}) {
  const T = useText(DIAGNOSIS_TEXT)
  const { again } = resultLinks(result, uncertainLabel, T)
  if (!again) return null
  return <ResultLinkButton link={again} variant="tertiary-gray" />
}

/**
 * Bố cục kết quả dùng chung cho màn kết quả chẩn đoán (diagnosis S5) và chi tiết tra cứu
 * (history S2), bản v3 (Figma U3, U3b, U3c, M3; DS3-07, DS3-08):
 * - **Từ 1024, hai cột 0,56 : 1** (400 + 712 ở 1440), cách 16. Trái: card ảnh (`photo`), card
 *   "Thông tin lượt tra cứu", lưu ý; cột này dính khi cuộn **chỉ khi vừa khung nhìn** (giữ
 *   quyết định 30/11, R2a, nay áp cho cột ảnh). Phải: card kết quả nền tối, rồi các card nội
 *   dung (`DISEASE`: "Triệu chứng" và "Các khả năng khác" chia đôi từ 768, "Hướng xử lý" rộng hết).
 * - **Dưới 1024** một cột: card ảnh gộp với thông tin lượt tra cứu (Figma M3; hai card tách ra từ
 *   1024 bằng `lg:contents`), card kết quả, các card nội dung, lưu ý. 768–1023 ảnh và thông tin
 *   chia đôi. Dưới 768 nút chính dính đáy ngay trên dock và không lặp trong card.
 * - "Chẩn đoán lại" nằm ở hàng tiêu đề trang (`ResultAgainAction`, nơi dùng đặt vào page header).
 */
export function ResultDetail({
  result,
  photo,
  uncertainLabel,
  notes,
  plantLink = null,
}: {
  result: DiagnosisResult
  /** Nội dung ảnh của màn (ảnh vuông, P1), bọc trong `ResultPhotoCard`. */
  photo: React.ReactNode
  /** Nút của lượt `UNCERTAIN`: "Chụp lại" (S5) hoặc "Chẩn đoán lại" (lịch sử). */
  uncertainLabel: string
  /** Lưu ý cuối cột ảnh, `type-footnote text-fg-subtlest` kèm icon `Info`. */
  notes: string[]
  /** Kết quả gắn cây ngay lúc chẩn đoán từ hồ sơ cây (chỉ có khi vừa chẩn đoán xong). */
  plantLink?: PlantLink | null
}) {
  const T = useText(DIAGNOSIS_TEXT)
  const { primary } = resultLinks(result, uncertainLabel, T)
  const [leftRef, sticky] = useFitsViewport<HTMLDivElement>()
  const cards = contentCards(result, T)

  return (
    <>
      <div
        className={cn(
          "grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,0.56fr)_minmax(0,1fr)] lg:items-start",
          // Mobile: chừa chỗ cho nút chính dính đáy (cao 48 + cách 16, `pb-16` theo thang DS 4.1).
          primary && "max-md:pb-16"
        )}
      >
        <div
          ref={leftRef}
          className={cn(
            "max-lg:contents lg:grid lg:min-w-0 lg:gap-4",
            sticky && "lg:sticky lg:top-6"
          )}
        >
          {/* Dưới 1024 là một card (ảnh + thông tin); từ 1024 tách thành hai card. */}
          <Card className="min-w-0 gap-3 p-3 max-lg:order-1 md:max-lg:grid md:max-lg:grid-cols-2 md:max-lg:items-center md:max-lg:gap-6 lg:contents">
            <div className="min-w-0 lg:rounded-xl lg:bg-surface lg:p-3">
              {photo}
            </div>
            <LookupInfo result={result} />
          </Card>
          <div className="grid gap-1 max-lg:order-4">
            {notes.map((note) => (
              <p
                key={note}
                className="m-0 flex items-start gap-2 type-footnote text-fg-subtlest"
              >
                <Info aria-hidden className="mt-px size-4 shrink-0" />
                {note}
              </p>
            ))}
          </div>
        </div>

        <div className="max-lg:contents lg:grid lg:min-w-0 lg:gap-4">
          <ResultSummaryCard
            result={result}
            primary={primary}
            plantLink={plantLink}
            className="max-lg:order-2"
          />
          {cards.length > 0 && (
            <div className="grid grid-cols-1 gap-4 max-lg:order-3 md:grid-cols-2">
              {cards.map((card) => (
                <div
                  key={card.key}
                  className={cn("grid min-w-0", !card.half && "md:col-span-2")}
                >
                  {card.node}
                </div>
              ))}
            </div>
          )}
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
 * Card kết quả nền tối (v3, DS3-08, Figma U3, U3b, U3c; thay dải đầu theo tone của P3): hàng tag
 * (dạng kết quả bằng `ResultStatus`, với `DISEASE` thêm `SeverityPill`), thân theo dạng kết quả,
 * cuối card là hàng nút: nút chính `accent` (dưới 768 dính đáy, không lặp ở đây) và
 * "Lưu vào cây trồng của tôi" kiểu `inverse`.
 */
function ResultSummaryCard({
  result,
  primary,
  plantLink,
  className,
}: {
  result: DiagnosisResult
  primary: ResultLink | null
  plantLink: PlantLink | null
  className?: string
}) {
  const T = useText(DIAGNOSIS_TEXT)
  const retakeTips = useText(RETAKE_TIPS)
  const top = result.predictions[0]
  const disease = top?.disease ?? null

  let body: React.ReactNode
  if (result.resultType === "DISEASE" && top && disease) {
    body = (
      <>
        <div className="grid gap-1">
          <p className="m-0 type-body text-fg-inverse-subtle">{T.LIKELY}</p>
          <h2 className="m-0 type-h2 font-semibold text-fg-inverse">
            {disease.name}
          </h2>
        </div>
        <ConfidenceMeter
          value={top.probability}
          label={T.CONFIDENCE}
          tone="inverse"
        />
        {disease.summary && (
          <p className="m-0 type-body-lg text-fg-inverse-subtle">
            {disease.summary}
          </p>
        )}
      </>
    )
  } else if (result.resultType === "HEALTHY" && top) {
    body = (
      <>
        <h2 className="m-0 type-h2 font-semibold text-fg-inverse">
          {T.HEALTHY_TITLE}
        </h2>
        <ConfidenceMeter
          value={top.probability}
          label={T.CONFIDENCE}
          tone="inverse"
        />
      </>
    )
  } else {
    body = (
      <>
        <h2 className="m-0 type-h2 font-semibold text-fg-inverse">
          {T.UNCERTAIN_TITLE}
        </h2>
        <BulletList items={retakeTips} inverse />
      </>
    )
  }

  return (
    <Card
      className={cn(
        "min-w-0 gap-5 bg-surface-inverse text-fg-inverse",
        className
      )}
    >
      <div className="flex flex-wrap gap-2">
        <ResultStatus resultType={result.resultType} />
        {result.resultType === "DISEASE" && disease && (
          <SeverityPill severity={disease.severity} />
        )}
      </div>
      {body}
      <div className="flex flex-wrap gap-2">
        {primary && (
          <ResultLinkButton
            link={primary}
            variant="accent"
            size="lg"
            className="max-md:hidden"
          />
        )}
        <SaveToPlant
          result={result}
          plantLink={plantLink}
          size="lg"
          tone="inverse"
          className="max-md:w-full"
        />
      </div>
    </Card>
  )
}

/**
 * Card các khả năng (L2, card đứng riêng): `DISEASE`, `HEALTHY` là "Các khả năng khác" (hạng 2–3,
 * không có thì ẩn card); `UNCERTAIN` là "Các khả năng để tham khảo" (mọi dự đoán, kèm dòng "Chỉ để
 * tham khảo, chưa phải kết luận.", BR-17). Mỗi dòng: tên, % đậm, thanh mảnh cao 6 (DS 7.16).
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
      <CardTitle level="section">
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
 * Các card nội dung dưới card kết quả, theo thứ tự Figma v3 (tiêu đề L2):
 * - `DISEASE`: "Triệu chứng" (tối đa 4 dòng đầu) và "Các khả năng khác" chia đôi từ 768 (`half`,
 *   thiếu một trong hai thì card còn lại rộng hết), rồi "Hướng xử lý" (danh sách đánh số).
 * - `HEALTHY`: "Gợi ý chăm sóc phòng bệnh" (trống thì ẩn), rồi "Các khả năng khác".
 * - `UNCERTAIN`: "Các khả năng để tham khảo".
 */
function contentCards(
  result: DiagnosisResult,
  T: DiagnosisText
): { key: string; node: React.ReactNode; half?: boolean }[] {
  const disease = result.predictions[0]?.disease ?? null
  const possibilities = possibilitiesCard(result, T)
  const cards: { key: string; node: React.ReactNode; half?: boolean }[] = []
  if (result.resultType === "DISEASE" && disease) {
    const symptoms = textLines(disease.symptoms).slice(0, SYMPTOM_LINES)
    const treatment = textLines(disease.treatment)
    const pair = symptoms.length > 0 && possibilities !== null
    if (symptoms.length > 0) {
      cards.push({
        key: "symptoms",
        half: pair,
        node: (
          <Card className="min-w-0">
            <CardTitle level="section">{T.SYMPTOMS}</CardTitle>
            <BulletList items={symptoms} />
          </Card>
        ),
      })
    }
    if (possibilities) {
      cards.push({ key: "possibilities", half: pair, node: possibilities })
    }
    if (treatment.length > 0) {
      cards.push({
        key: "treatment",
        node: (
          <Card className="min-w-0">
            <CardTitle level="section">{T.TREATMENT}</CardTitle>
            <NumberedList items={treatment} boxed />
          </Card>
        ),
      })
    }
    return cards
  }
  if (result.resultType === "HEALTHY" && result.crop.careGuide) {
    cards.push({
      key: "care",
      node: (
        <Card className="min-w-0">
          <CardTitle level="section">{T.CARE_GUIDE}</CardTitle>
          <p className="m-0 type-body-lg whitespace-pre-line text-fg">
            {result.crop.careGuide}
          </p>
        </Card>
      ),
    })
  }
  if (possibilities) cards.push({ key: "possibilities", node: possibilities })
  return cards
}

/**
 * "Thông tin lượt tra cứu" (Bảng 4.6; Figma v3 U3, M3): lưới hai cột, nhãn nằm trên giá trị.
 * "Loại cây", "Tên cây" (chỉ khi lượt đã gắn cây; giữ nhãn Bảng 4.6, P5), "Thời gian tra cứu"
 * (`dd/MM/yyyy HH:mm`), với `DISEASE` thêm "Nhóm tác nhân". Nhãn dùng chung với lịch sử (OQ-44).
 * Từ 1024 là card riêng có tiêu đề L2; dưới 1024 nằm chung card với ảnh, tiêu đề chỉ cho trình
 * đọc màn hình.
 */
function LookupInfo({ result }: { result: DiagnosisResult }) {
  const T = useText(DIAGNOSIS_TEXT)
  const H = useText(HISTORY_TEXT)
  const pathogenGroup = useText(PATHOGEN_GROUP_LABEL)
  const titleId = React.useId()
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
    <section
      aria-labelledby={titleId}
      className="grid min-w-0 gap-1 px-2 pb-1 lg:gap-2 lg:rounded-xl lg:bg-surface lg:p-(--space-card)"
    >
      <CardTitle id={titleId} level="section" className="max-lg:sr-only">
        {T.LOOKUP_INFO}
      </CardTitle>
      <InfoList className="grid-cols-2 gap-x-4 divide-y-0">
        {rows.map((row) => (
          <InfoRow key={row.term} label={row.term} stacked>
            {row.value}
          </InfoRow>
        ))}
      </InfoList>
    </section>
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
              <span className="shrink-0 type-body font-semibold text-fg tabular-nums">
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

/**
 * Danh sách chấm `type-body-lg` (triệu chứng, hướng dẫn chụp lại). `inverse`: trên card kết quả
 * nền tối, chữ `text-fg-inverse`, chấm màu nhấn.
 */
function BulletList({
  items,
  inverse = false,
}: {
  items: readonly string[]
  inverse?: boolean
}) {
  return (
    <ul
      className={cn(
        "m-0 grid list-disc gap-2 pl-5 type-body-lg",
        inverse
          ? "text-fg-inverse marker:text-accent-bold"
          : "text-fg marker:text-fg-subtlest"
      )}
    >
      {items.map((line, i) => (
        <li key={i}>{line}</li>
      ))}
    </ul>
  )
}

/**
 * Danh sách đánh số ("Hướng xử lý"; Figma v3 U3, M3): số trong ô tròn 28 nền `bg-accent-bold`,
 * chữ `type-body-lg`, các mục cách nhau 12. `boxed`: từ 768 mỗi mục là một khối chìm bo 20
 * (`bg-surface-sunken`). Dùng chung với "Bệnh đang mắc" ở chi tiết cây (không `boxed`).
 */
export function NumberedList({
  items,
  boxed = false,
}: {
  items: string[]
  boxed?: boolean
}) {
  return (
    <ol className={cn("m-0 grid list-none p-0", boxed ? "gap-3" : "gap-4")}>
      {items.map((line, i) => (
        <li
          key={i}
          className={cn(
            "flex items-start gap-3",
            boxed && "md:rounded-lg md:bg-surface-sunken md:px-4 md:py-3"
          )}
        >
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-accent-bold type-footnote font-semibold text-fg-on-accent tabular-nums">
            {i + 1}
          </span>
          <span className="min-w-0 type-body-lg text-fg">{line}</span>
        </li>
      ))}
    </ol>
  )
}

/**
 * Nội dung ảnh của màn kết quả (P1, P2): ảnh vuông bo 20, có thể kèm điều khiển bên dưới (vd đổi
 * ảnh ở lịch sử). Không đặt tag dạng kết quả trên ảnh (P3), không có gợi ý phóng to. Khung card do
 * `ResultDetail` vẽ (v3: dưới 1024 chung card với thông tin lượt tra cứu).
 */
export function ResultPhotoCard({ children }: { children: React.ReactNode }) {
  return <div className="grid min-w-0 gap-3">{children}</div>
}

/**
 * Khung chờ đúng hình (DS 7.15) của bố cục kết quả v3: cột trái card ảnh vuông và card thông tin;
 * cột phải card kết quả nền tối (tag, tiêu đề, độ tin cậy) và một card nội dung. Dùng chung với
 * chi tiết lịch sử.
 */
export function ResultSkeleton() {
  const T = useText(DIAGNOSIS_TEXT)
  return (
    <div
      role="status"
      aria-live="polite"
      className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,0.56fr)_minmax(0,1fr)] lg:items-start"
    >
      <span className="sr-only">{T.LOADING}</span>
      <div className="grid gap-4">
        <Card className="p-3">
          <Skeleton className="aspect-square rounded-lg" />
        </Card>
        <Card className="gap-3 max-lg:hidden">
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-10" />
        </Card>
      </div>
      <div className="grid gap-4">
        <Card className="gap-5">
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-10" />
        </Card>
        <Card className="gap-3">
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-12" />
        </Card>
      </div>
    </div>
  )
}
