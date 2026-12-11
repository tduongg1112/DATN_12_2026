"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRight, Camera, ChevronRight, Info } from "lucide-react"

import { CoverImage } from "@/components/ds/cover-image"
import { ResultStatus } from "@/components/ds/result-status"
import { SeverityPill } from "@/components/ds/severity-pill"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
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
  /** `disease`: mũi tên sau chữ; `again`: icon máy ảnh trước chữ (Figma U3). */
  kind: "disease" | "again"
}

/**
 * Nút của màn kết quả (DS3-07; bản v4, Figma U3, U3b, U3c):
 * - `again`: "Chẩn đoán lại" ở hàng tiêu đề trang (`DISEASE`, `HEALTHY`; `UNCERTAIN` ở lịch sử).
 * - `primary`: nút chính `accent` trong thẻ Moss (dưới 768 dính đáy). `DISEASE`: "Xem chi tiết bệnh"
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
  size?: "md"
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
 * nút viền `tertiary-gray` với icon máy ảnh. Trả `null` khi dạng kết quả không có nút này.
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
 * (history S2), bản v4 (Figma U3, U3b, U3c, M3; DS3-07, DS4-05):
 * - **Từ 1024, hai cột 0,57 : 1** (392 + 688 ở 1440) cách 24, **bằng đáy**. Trái: ảnh (`photo`),
 *   thẻ "Thông tin lượt tra cứu", lưu ý. Ảnh của màn kết quả (`ResultPhoto`) giãn cao cho hai cột
 *   bằng đáy (tối thiểu vuông, tối đa 1,5 lần bề rộng). Phải: **thẻ nền Moss** kết quả, rồi các thẻ
 *   sáng (`DISEASE`: "Triệu chứng" và "Các khả năng khác" chia 1,4 : 1 từ 768, "Hướng xử lý"
 *   rộng hết); cột ảnh cao hơn thì lưới thẻ sáng giãn cho bằng đáy.
 * - **Dưới 1024** một cột, các khối cách nhau 20 (mobile) hoặc 24: thẻ ảnh gộp với thông tin lượt
 *   tra cứu (Figma M3; từ 1024 tách ra bằng `lg:contents`), thẻ Moss, các thẻ nội dung, lưu ý.
 *   768–1023 ảnh và thông tin chia đôi. Dưới 768 nút chính dính đáy trên dock, không lặp trong thẻ.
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
  /** Ảnh của màn: `ResultPhoto` (kết quả chẩn đoán) hoặc nội dung bọc `ResultPhotoCard`. */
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
  const cards = contentCards(result, T)

  return (
    <>
      <div
        className={cn(
          "grid grid-cols-1 gap-5 md:gap-6 lg:grid-cols-[minmax(0,0.57fr)_minmax(0,1fr)]",
          // Mobile: chừa chỗ cho nút chính dính đáy (cao 52 + cách 12).
          primary && "max-md:pb-16"
        )}
      >
        {/* `@container`: ảnh giãn cao tối đa 1,5 lần bề rộng cột (`cqw`). */}
        <div className="max-lg:contents lg:@container lg:flex lg:min-w-0 lg:flex-col lg:gap-6">
          {/* Dưới 1024 là một thẻ (ảnh + thông tin), xếp sau thẻ kết luận Moss để người dùng thấy kết quả ngay. */}
          <Card className="min-w-0 gap-3 p-3 max-lg:order-2 md:max-lg:grid md:max-lg:grid-cols-2 md:max-lg:items-center md:max-lg:gap-6 lg:contents">
            <div className="grid min-w-0 lg:contents">{photo}</div>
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

        <div className="max-lg:contents lg:flex lg:min-w-0 lg:flex-col lg:gap-6">
          <ResultSummaryCard
            result={result}
            primary={primary}
            plantLink={plantLink}
            className="max-lg:order-1"
          />
          {cards.length > 0 && (
            // Từ 1024 lưới giãn tới đáy cột (các hàng chia phần dư) khi cột ảnh cao hơn.
            <div className="grid grid-cols-1 gap-5 max-lg:order-3 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:gap-6 lg:flex-1">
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

      {/* BR-21 / C4 12d. Dưới 768: dính đáy trên dock kèm nền chuyển mờ tránh đè cắt nội dung. */}
      {primary && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-10 bg-gradient-to-t from-canvas via-canvas/95 to-transparent px-5 pt-6 pb-[calc(94px+env(safe-area-inset-bottom,0px))] md:hidden">
          <div className="pointer-events-auto">
            <ResultLinkButton link={primary} className="w-full" />
          </div>
        </div>
      )}
    </>
  )
}

/**
 * Ảnh của màn kết quả chẩn đoán (P2; bản v4, Figma U3, M3): dưới 1024 vuông bo 20 trong thẻ ảnh;
 * từ 1024 ảnh trần bo 28, tối thiểu vuông và **giãn cao** theo cột kết quả để hai cột bằng đáy
 * (tối đa 1,5 lần bề rộng, phần dư nằm cuối cột). Ảnh phủ kín ô (`object-fit: cover`). Không đặt
 * tag dạng kết quả trên ảnh (P3).
 */
export function ResultPhoto({ src, alt }: { src: string | null; alt: string }) {
  return (
    <div className="relative min-w-0 lg:max-h-[150cqw] lg:flex-1">
      {/* Giữ chiều cao tối thiểu bằng bề rộng. */}
      <div aria-hidden className="pt-[100%]" />
      <CoverImage
        src={src}
        alt={alt}
        iconSize={56}
        className="absolute inset-0 rounded-lg lg:rounded-2xl"
      />
    </div>
  )
}

/**
 * Thẻ kết quả **nền Moss** (`<Card tone="inverse">`, DS4-05; bản v4, Figma U3, U3b, U3c, M3):
 * - Phần đầu: hàng tag (`ResultStatus`, với `DISEASE` thêm `SeverityPill`), rồi tên kết quả
 *   `type-h2` (`DISEASE` có nhãn "Có khả năng là" phía trên). Bên phải (từ 768; dưới 768 nằm dưới)
 *   là khối độ tin cậy (`DISEASE`, `HEALTHY`).
 * - Thân: `DISEASE` có tóm tắt bệnh; `UNCERTAIN` có hướng dẫn chụp lại (chấm Sprout).
 * - Hàng nút cách nhau 12, nút phụ trước: "Lưu vào cây trồng của tôi" (`inverse`), rồi nút chính
 *   `accent` (dưới 768 dính đáy, không lặp ở đây). `HEALTHY` không có nút chính.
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

  let heading: React.ReactNode
  let extra: React.ReactNode = null
  let confidence: number | null = null
  if (result.resultType === "DISEASE" && top && disease) {
    heading = (
      <div className="grid gap-1.5">
        <p className="m-0 type-label text-fg-inverse-subtle">{T.LIKELY}</p>
        <h2 className="m-0 type-h2 [overflow-wrap:anywhere] text-fg-inverse">
          {disease.name}
        </h2>
      </div>
    )
    confidence = top.probability
    if (disease.summary) {
      extra = (
        <p className="m-0 type-body-lg text-fg-inverse-subtle">
          {disease.summary}
        </p>
      )
    }
  } else if (result.resultType === "HEALTHY" && top) {
    heading = (
      <h2 className="m-0 type-h2 text-fg-inverse">{T.HEALTHY_TITLE}</h2>
    )
    confidence = top.probability
  } else {
    heading = (
      <h2 className="m-0 type-h2 text-fg-inverse">{T.UNCERTAIN_TITLE}</h2>
    )
    extra = <BulletList items={retakeTips} inverse />
  }

  return (
    <Card tone="inverse" className={cn("min-w-0 gap-6", className)}>
      <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between md:gap-6">
        <div className="grid min-w-0 flex-1 content-start gap-4">
          <div className="flex flex-wrap gap-2">
            <ResultStatus resultType={result.resultType} />
            {result.resultType === "DISEASE" && disease && (
              <SeverityPill severity={disease.severity} />
            )}
          </div>
          {heading}
        </div>
        {confidence !== null && (
          <ConfidenceBlock value={confidence} label={T.CONFIDENCE} />
        )}
      </div>
      {extra}
      <div className="flex flex-col gap-3 md:flex-row md:flex-wrap">
        <SaveToPlant
          result={result}
          plantLink={plantLink}
          tone="inverse"
          className="max-md:w-full"
        />
        {primary && (
          <ResultLinkButton
            link={primary}
            variant="accent"
            className="max-md:hidden"
          />
        )}
      </div>
    </Card>
  )
}

/**
 * Khối độ tin cậy trên thẻ Moss (bản v4, Figma U3, M3): khối lồng kính tối (trắng 6%, viền trắng
 * 10%, bo 20). Số lớn màu Sprout (`type-kpi` dưới 768, `type-figure` từ 768), nhãn `type-label`,
 * thanh cao 6 (rãnh trắng 12%, phần đầy Sprout). Dưới 768 số bên trái, nhãn và thanh bên phải;
 * từ 768 xếp dọc, rộng 192, căn phải. Làm tròn **xuống** như `formatPercent` (BR-12).
 */
function ConfidenceBlock({ value, label }: { value: number; label: string }) {
  const percent = formatPercent(Math.min(1, Math.max(0, value)))
  return (
    <div className="flex shrink-0 items-center gap-5 rounded-lg border border-white/10 bg-white/6 px-5 py-4 md:w-48 md:flex-col md:items-stretch md:gap-2 md:px-6 md:py-5 md:text-right">
      <span aria-hidden className="type-kpi text-highlight md:type-figure">
        {percent}
      </span>
      <div className="grid min-w-0 flex-1 gap-2.5">
        <span aria-hidden className="type-label text-fg-inverse-subtle">
          {label}
        </span>
        <div
          role="meter"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Number.parseInt(percent, 10)}
          aria-valuetext={percent}
          className="h-1.5 overflow-hidden rounded-full bg-white/12"
        >
          <span
            className="block h-full rounded-full bg-highlight"
            style={{ width: percent }}
          />
        </div>
      </div>
    </div>
  )
}

/** Tiêu đề thẻ nội dung ở màn kết quả (bản v4, Figma U3): nhãn viết hoa `type-label`. */
function ContentTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="m-0 type-label text-fg-subtle">{children}</h2>
}

/**
 * Thẻ các khả năng: `DISEASE`, `HEALTHY` là "Các khả năng khác" (hạng 2–3, không có thì ẩn thẻ);
 * `UNCERTAIN` là "Các khả năng để tham khảo" (mọi dự đoán, kèm dòng "Chỉ để tham khảo, chưa phải
 * kết luận.", BR-17).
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
      <ContentTitle>
        {uncertain ? T.REFERENCE_POSSIBILITIES : T.OTHER_POSSIBILITIES}
      </ContentTitle>
      <PredictionList items={items} />
      {uncertain && (
        <p className="m-0 type-footnote text-fg-subtlest">{T.REFERENCE_ONLY}</p>
      )}
    </Card>
  )
}

/**
 * Các thẻ sáng dưới thẻ Moss, theo thứ tự Figma v4 (tiêu đề `type-label`):
 * - `DISEASE`: "Triệu chứng" (tối đa 4 dòng đầu) và "Các khả năng khác" chia 1,4 : 1 từ 768
 *   (`half`; thiếu một trong hai thì thẻ còn lại rộng hết), rồi "Hướng xử lý" (danh sách đánh số
 *   trên khối tint).
 * - `HEALTHY`: "Gợi ý chăm sóc phòng bệnh" (đoạn văn; trống thì ẩn), rồi "Các khả năng khác".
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
            <ContentTitle>{T.SYMPTOMS}</ContentTitle>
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
            <ContentTitle>{T.TREATMENT}</ContentTitle>
            <NumberedList items={treatment} tone="tint" />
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
          <ContentTitle>{T.CARE_GUIDE}</ContentTitle>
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
 * "Thông tin lượt tra cứu" (Bảng 4.6; bản v4, Figma U3, M3). "Loại cây", "Tên cây" (chỉ khi lượt
 * đã gắn cây; giữ nhãn Bảng 4.6, P5), "Thời gian tra cứu" (`dd/MM/yyyy HH:mm`), với `DISEASE` thêm
 * "Nhóm tác nhân". Nhãn dùng chung với lịch sử (OQ-44).
 * - Từ 1024: thẻ riêng, tiêu đề `type-label`, mỗi dòng nhãn trái giá trị phải, chia bằng đường mảnh.
 * - Dưới 1024: nằm chung thẻ với ảnh, lưới hai cột nhãn trên giá trị, tiêu đề chỉ cho trình đọc
 *   màn hình.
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
      // Từ 1024 là thẻ riêng: cùng hình `<Card>` (khung thẻ gộp đã `display: contents`).
      className="grid min-w-0 gap-1 px-2 pb-1 lg:gap-2 lg:rounded-xl lg:border lg:border-line-card lg:bg-surface lg:p-(--space-card) lg:shadow-card"
    >
      <h2
        id={titleId}
        className="m-0 type-label text-fg-subtle max-lg:sr-only"
      >
        {T.LOOKUP_INFO}
      </h2>
      <dl className="m-0 grid grid-cols-2 gap-x-4 lg:grid-cols-1 lg:divide-y lg:divide-line-subtlest">
        {rows.map((row) => (
          <div
            key={row.term}
            className="grid min-w-0 content-start gap-0.5 py-2 lg:flex lg:min-h-11 lg:items-center lg:justify-between lg:gap-4 lg:py-2.5"
          >
            <dt className="type-body-sm text-fg-subtlest lg:shrink-0 lg:type-body">
              {row.term}
            </dt>
            <dd className="m-0 min-w-0 type-body font-medium [overflow-wrap:anywhere] text-fg lg:text-right">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

/**
 * Danh sách dự đoán (bản v4, Figma U3, U3c): tên bệnh hoặc "Cây khoẻ mạnh" bên trái, phần trăm
 * `font-medium` bên phải, thanh cao 4 (rãnh Moss 10%, phần đầy Leaf; trang trí, số đã đủ nghĩa);
 * các dòng chia bằng đường mảnh.
 */
function PredictionList({ items }: { items: DiagnosisPrediction[] }) {
  const T = useText(DIAGNOSIS_TEXT)
  return (
    <ul className="m-0 grid list-none divide-y divide-line-subtlest p-0">
      {items.map((p) => {
        const percent = formatPercent(p.probability)
        const canOpen = Boolean(p.disease?.detailAvailable)
        const inner = (
          <>
            <div className="flex items-center justify-between gap-3">
              <span className="min-w-0 flex-1 type-body-sm text-fg">
                {p.disease?.name ?? T.HEALTHY_TITLE}
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 type-body-sm font-medium text-fg type-num">
                {percent}
                {canOpen && (
                  <ChevronRight
                    aria-hidden
                    className="size-4 text-icon-subtle"
                  />
                )}
              </span>
            </div>
            <div
              aria-hidden
              className="h-1 overflow-hidden rounded-full bg-surface-inverse/10"
            >
              <span
                className="block h-full rounded-full bg-indicator-success"
                style={{ width: percent }}
              />
            </div>
          </>
        )
        return (
          <li key={p.rank} className="py-3 first:pt-0 last:pb-0">
            {canOpen && p.disease ? (
              <Link
                href={diseaseDetailHref(p.disease.id)}
                className="-mx-2 grid gap-2.5 rounded-sm px-2 py-1 transition-colors duration-[var(--dur-fast)] ease-standard outline-none hover:bg-item-hover focus-visible:ring-focus-brand"
              >
                {inner}
              </Link>
            ) : (
              <div className="grid gap-2.5">{inner}</div>
            )}
          </li>
        )
      })}
    </ul>
  )
}

/**
 * Danh sách chấm (triệu chứng `type-body-lg`, hướng dẫn chụp lại). `inverse`: trên thẻ Moss, chữ
 * `type-body` trắng, chấm Sprout (Figma U3c).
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
        "m-0 grid list-disc gap-2 pl-5",
        inverse
          ? "type-body text-fg-inverse marker:text-highlight"
          : "type-body-lg text-fg marker:text-fg-subtlest"
      )}
    >
      {items.map((line, i) => (
        <li key={i}>{line}</li>
      ))}
    </ul>
  )
}

/**
 * Danh sách đánh số ("Hướng xử lý"). Dùng chung với "Bệnh đang mắc" ở chi tiết cây.
 * - `tone="tint"` (bản v4, Figma U3, M3; màn kết quả): mỗi mục là khối nền tint bo 20, padding
 *   12/16, số trong ô tròn Moss 32 chữ trắng, chữ `type-body-lg`; các mục cách nhau 12, ở mọi bề rộng.
 * - Mặc định (chi tiết cây, chưa đổi ở đợt này): số trong ô tròn Sprout 28; `boxed` thì từ 768 mỗi
 *   mục là khối chìm bo 20 (`bg-surface-sunken`).
 */
export function NumberedList({
  items,
  boxed = false,
  tone = "default",
}: {
  items: string[]
  boxed?: boolean
  tone?: "default" | "tint"
}) {
  if (tone === "tint") {
    return (
      <ol className="m-0 grid list-none gap-3 p-0">
        {items.map((line, i) => (
          <li
            key={i}
            className="flex items-center gap-3.5 rounded-lg bg-brand-subtle/70 px-4 py-3"
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-surface-inverse type-body-sm font-medium text-fg-inverse type-num">
              {i + 1}
            </span>
            <span className="min-w-0 type-body-lg text-fg">{line}</span>
          </li>
        ))}
      </ol>
    )
  }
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
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-accent-bold type-footnote font-medium text-fg-on-accent type-num">
            {i + 1}
          </span>
          <span className="min-w-0 type-body-lg text-fg">{line}</span>
        </li>
      ))}
    </ol>
  )
}

/**
 * Khung ảnh cho chi tiết tra cứu (lịch sử; P1, P2): ảnh kèm điều khiển bên dưới (vd đổi ảnh đã
 * chỉnh / ảnh gốc). Dưới 1024 nằm trong thẻ ảnh gộp của `ResultDetail`; từ 1024 (khung thẻ gộp
 * đã `display: contents`) tự vẽ thành thẻ (cùng hình `<Card>`, bo 28, padding 12). Không đặt tag
 * dạng kết quả trên ảnh (P3). Màn kết quả chẩn đoán dùng `ResultPhoto`.
 */
export function ResultPhotoCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-w-0 gap-3 lg:rounded-2xl lg:border lg:border-line-card lg:bg-surface lg:p-3 lg:shadow-card">
      {children}
    </div>
  )
}

/**
 * Khung chờ đúng hình (DS 7.15) của bố cục kết quả v4: cột trái thẻ ảnh vuông và thẻ thông tin;
 * cột phải thẻ Moss (tag, tên, khối độ tin cậy) và một thẻ nội dung. Dùng chung với chi tiết
 * lịch sử.
 */
export function ResultSkeleton() {
  const T = useText(DIAGNOSIS_TEXT)
  return (
    <div
      role="status"
      aria-live="polite"
      className="grid grid-cols-1 gap-5 md:gap-6 lg:grid-cols-[minmax(0,0.57fr)_minmax(0,1fr)] lg:items-start"
    >
      <span className="sr-only">{T.LOADING}</span>
      <div className="grid gap-6">
        <Card className="p-3">
          <Skeleton className="aspect-square rounded-lg" />
        </Card>
        <Card className="gap-3 max-lg:hidden">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-10" />
          <Skeleton className="h-10" />
        </Card>
      </div>
      <div className="grid gap-6">
        <Card tone="inverse" className="gap-5">
          <Skeleton className="h-6 w-1/3 bg-white/10" />
          <Skeleton className="h-9 w-2/3 bg-white/10" />
          <Skeleton className="h-12 w-1/2 bg-white/10" />
        </Card>
        <Card className="gap-3">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-12" />
        </Card>
      </div>
    </div>
  )
}
