"use client"

import * as React from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  BookOpen,
  Camera,
  Droplets,
  Info,
  type LucideIcon,
  ScanSearch,
  ShieldCheck,
  SprayCan,
} from "lucide-react"

import { CoverImage } from "@/components/ds/cover-image"
import { InfoList, InfoRow } from "@/components/ds/info-row"
import { SeverityPill } from "@/components/ds/severity-pill"
import { EmptyState, ErrorState } from "@/components/ds/states"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useApiRequest } from "@/hooks/use-api-request"
import { libraryApi } from "@/lib/api/library"
import { useText } from "@/lib/i18n"
import {
  DETAIL_SECTIONS,
  LIBRARY_TEXT,
  PATHOGEN_GROUP_LABEL,
} from "@/lib/library/text"
import { diagnoseHref, parsePositiveId, ROUTES } from "@/lib/navigation"
import type {
  DiseaseCard as DiseaseCardData,
  DiseaseDetail,
} from "@/lib/types/library"
import { cn } from "@/lib/utils"

import { DiseaseCard } from "./disease-card"

/**
 * S3 Chi tiết bệnh (US-03, US-04; BR-06, 07, 09). Dùng chung cho thư viện, kết quả chẩn
 * đoán và lịch sử. Đọc `?id=` bằng `useSearchParams` nên trang phải bọc `<Suspense>`.
 */
export function DiseaseDetailView() {
  const T = useText(LIBRARY_TEXT)
  const searchParams = useSearchParams()
  const id = parsePositiveId(searchParams.get("id"))
  const { data, error, loading, reload } = useApiRequest(
    id === null ? null : `disease:${id}`,
    (signal) => libraryApi.disease(id ?? 0, signal)
  )

  // Thiếu id, id sai, hoặc bệnh không còn công khai (BR-01) đều coi là không tìm thấy.
  // Rẽ nhánh theo `code`, không theo status (fe-coding-rules mục 5).
  if (
    id === null ||
    error?.code === "DISEASE_NOT_FOUND" ||
    error?.code === "VALIDATION_ERROR"
  ) {
    return (
      <Card>
        <EmptyState
          illustration="not-found"
          icon={BookOpen}
          message={T.NOT_FOUND}
          secondaryAction={{ label: T.SEE_ALL, href: ROUTES.library }}
        />
      </Card>
    )
  }
  if (error) return <ErrorState message={error.message} onRetry={reload} />
  if (loading || !data) return <DiseaseDetailSkeleton />
  return <DiseaseDetailContent key={data.id} disease={data} />
}

/** Bốn mục nội dung của BR-06: khoá, icon ở thẻ từ 1280 (Figma U8). */
type SectionKey = "symptoms" | "causes" | "prevention" | "treatment"

const SECTION_ICON: Record<SectionKey, LucideIcon> = {
  symptoms: ScanSearch,
  causes: Droplets,
  prevention: ShieldCheck,
  treatment: SprayCan,
}

/**
 * Phần hiển thị của trang chi tiết bệnh. Dùng chung cho trang của người dùng và trang xem
 * trước của quản trị (catalog BR-07, OQ-58), nên xem trước đúng như người dùng sẽ thấy.
 * `preview`: nút và liên kết không bấm được, nút chính không dính đáy.
 *
 * Bố cục v4 (Figma U8, M8; design_system/screens/disease_library.md S3), các khối cách nhau 24
 * (mobile 20):
 * - Từ 1280: hàng đầu là thẻ ảnh lớn bo 28 (ảnh phủ kín, tag mức nguy hại góc trên trái, dải ảnh
 *   nhỏ trong tấm kính góc trên phải, bảng kính tối ở đáy có tên `type-h2`, tác nhân, mô tả) và
 *   cột phải 352 (thẻ thông tin có nút chính, thẻ "Các bệnh liên quan"), hai cột bằng đáy. Dưới
 *   là các mục BR-06, mỗi mục một thẻ có icon trong ô tròn, lưới hai cột; mục "Biện pháp xử lý"
 *   là thẻ nền Moss (khối hướng dẫn, DS4-05). Cuối là lưu ý "chỉ mang tính tham khảo".
 * - Dưới 1280: ảnh, tag mức nguy hại, tên, tác nhân, mô tả và hàng thông tin gộp **một thẻ**;
 *   các mục nội dung chung một thẻ, ngăn bằng đường liền; lưu ý; "Các bệnh liên quan" là tiêu đề
 *   trên nền trang và mỗi bệnh một thẻ. Dưới 768 nút chính dính đáy ngay trên dock (DS3-07).
 */
export function DiseaseDetailContent({
  disease,
  preview = false,
}: {
  disease: DiseaseDetail
  preview?: boolean
}) {
  const T = useText(LIBRARY_TEXT)
  const S = useText(DETAIL_SECTIONS)
  const [imageIndex, setImageIndex] = React.useState(0)
  const currentImage = disease.images[imageIndex] ?? null
  // Mục có giá trị null thì ẩn (BR-06).
  const sections: { key: SectionKey; title: string; text: string | null }[] = [
    { key: "symptoms", title: S.SYMPTOMS, text: disease.symptoms },
    { key: "causes", title: S.CAUSES, text: disease.causes },
    { key: "prevention", title: S.PREVENTION, text: disease.prevention },
    { key: "treatment", title: S.TREATMENT, text: disease.treatment },
  ]
  const visibleSections = sections.filter((s) => s.text)
  const hasRelated = disease.related.length > 0

  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-5 md:gap-6",
        // Mobile: chừa chỗ cho nút "Chẩn đoán cây của bạn" dính đáy.
        !preview && "pb-16 md:pb-0"
      )}
    >
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] xl:items-start">
        {/* Một khối cho cả hai bố cục: dưới 1280 là thẻ có ảnh trên, chữ dưới; từ 1280 ảnh phủ
         * kín thẻ (`absolute`, nằm sau chữ nhờ `isolate`) và khối chữ thành bảng kính tối ở đáy. */}
        <Card className="relative isolate min-w-0 gap-4 p-3 md:p-3 xl:min-h-120 xl:max-h-140 xl:justify-end xl:overflow-hidden xl:rounded-2xl xl:p-5">
          <Gallery
            disease={disease}
            index={imageIndex}
            onSelect={setImageIndex}
          />
          <div className="grid gap-4 px-2 pb-2 xl:gap-3 xl:rounded-xl xl:p-6 xl:glass-dark">
            <div className="grid gap-2">
              <SeverityPill
                severity={disease.severity}
                className="self-start justify-self-start xl:hidden"
              />
              <h2 className="m-0 type-h2 text-fg-strong xl:text-fg-inverse">
                {disease.name}
              </h2>
              {disease.pathogen && (
                <p className="m-0 type-body-sm text-fg-subtlest xl:text-fg-inverse-subtle">
                  {S.PATHOGEN}:{" "}
                  <i className="text-fg-subtle max-md:block xl:text-fg-inverse">
                    {disease.pathogen}
                  </i>
                </p>
              )}
            </div>
            {disease.summary && (
              <p className="m-0 type-body-lg text-fg xl:text-fg-inverse">
                {disease.summary}
              </p>
            )}
            {currentImage?.caption && (
              <p className="m-0 hidden type-footnote text-fg-inverse-subtle [overflow-wrap:anywhere] xl:block">
                {currentImage.caption}
              </p>
            )}
            <div className="grid gap-4 border-t border-line-subtlest pt-2 xl:hidden">
              <DiseaseInfo disease={disease} hideSeverity />
              <DiagnoseButton
                disease={disease}
                preview={preview}
                className={preview ? undefined : "hidden md:flex"}
              />
            </div>
          </div>
        </Card>
        <aside className="hidden min-w-0 xl:grid xl:content-start xl:gap-6">
          <Card className="gap-5">
            <DiseaseInfo disease={disease} spread />
            <DiagnoseButton disease={disease} preview={preview} />
          </Card>
          {hasRelated && <RelatedCard items={disease.related} inert={preview} />}
        </aside>
      </div>

      {visibleSections.length > 0 && (
        <>
          {/* Dưới 1280 (Figma M8): các mục BR-06 chung một thẻ, ngăn bằng đường liền. */}
          <Card className="gap-4 xl:hidden">
            {visibleSections.map((section) => (
              <section
                key={section.key}
                className="grid gap-2 border-t border-line-subtlest pt-4 first:border-t-0 first:pt-0"
              >
                <h3 className="m-0 type-subsection text-fg-strong">
                  {section.title}
                </h3>
                <p className="m-0 type-body-lg whitespace-pre-line text-fg">
                  {section.text}
                </p>
              </section>
            ))}
          </Card>
          {/* Từ 1280 (Figma U8): mỗi mục một thẻ, lưới hai cột; "Biện pháp xử lý" nền Moss. */}
          <div className="hidden gap-6 xl:grid xl:grid-cols-2">
            {visibleSections.map((section) => (
              <SectionCard key={section.key} section={section} />
            ))}
          </div>
        </>
      )}
      <p className="m-0 flex items-start gap-2 px-1 type-footnote text-fg-subtlest">
        <Info aria-hidden className="mt-px size-4 shrink-0 text-icon-subtle" />
        {T.DISCLAIMER}
      </p>
      {hasRelated && (
        <RelatedList
          items={disease.related}
          inert={preview}
          className="xl:hidden"
        />
      )}

      {/* BR-09. Dưới 768: dính đáy ngay trên dock (dock cao 62, cách đáy 22), có nền chuyển mờ tránh đè cắt chữ. */}
      {!preview && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-10 bg-gradient-to-t from-canvas via-canvas/95 to-transparent px-5 pt-6 pb-[calc(96px+env(safe-area-inset-bottom,0px))] md:hidden">
          <div className="pointer-events-auto">
            <DiagnoseButton disease={disease} />
          </div>
        </div>
      )}
    </div>
  )
}

/**
 * Thẻ một mục nội dung từ 1280 (Figma U8): padding 28, icon 20 trong ô tròn 40 (nền tint; thẻ
 * Moss: nền Sprout), tiêu đề L2, đoạn `type-body-lg`. Mục "Biện pháp xử lý" là thẻ nền Moss.
 */
function SectionCard({
  section,
}: {
  section: { key: SectionKey; title: string; text: string | null }
}) {
  const Icon = SECTION_ICON[section.key]
  const inverse = section.key === "treatment"
  return (
    <Card
      tone={inverse ? "inverse" : undefined}
      className={cn("gap-4 p-7 md:p-7", inverse && "wash-leaf")}
    >
      <div className="flex items-center gap-3.5">
        <span
          aria-hidden
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-full",
            inverse
              ? "bg-highlight text-fg-on-accent"
              : "bg-brand-subtle text-icon-brand"
          )}
        >
          <Icon className="size-5" />
        </span>
        <h3
          className={cn(
            "m-0 type-section",
            inverse ? "text-fg-inverse" : "text-fg-strong"
          )}
        >
          {section.title}
        </h3>
      </div>
      <p
        className={cn(
          "m-0 type-body-lg whitespace-pre-line",
          inverse ? "text-fg-inverse" : "text-fg-subtle"
        )}
      >
        {section.text}
      </p>
    </Card>
  )
}

/** "Chẩn đoán cây của bạn" (BR-09): nút chính rộng hết, chọn sẵn loại cây của bệnh (OQ-05). */
function DiagnoseButton({
  disease,
  preview = false,
  className,
}: {
  disease: DiseaseDetail
  preview?: boolean
  className?: string
}) {
  const T = useText(LIBRARY_TEXT)
  return (
    <div inert={preview} className={cn("flex", className)}>
      <Button
        className="w-full"
        nativeButton={false}
        render={<Link href={diagnoseHref(disease.crop.id)} />}
      >
        <Camera aria-hidden />
        {T.DIAGNOSE_YOUR_PLANT}
      </Button>
    </div>
  )
}

/**
 * Ảnh và dải ảnh nhỏ khi có từ 2 ảnh (BR-06, BR-08). Dưới 1280: ảnh 16 : 9 bo 16, dải ảnh 64 bên
 * dưới. Từ 1280 (Figma U8): ảnh phủ kín thẻ cha (thẻ cha `relative isolate`), tag mức nguy hại ở
 * góc trên trái, dải ảnh 52 trong tấm kính ở góc trên phải.
 */
function Gallery({
  disease,
  index,
  onSelect,
}: {
  disease: DiseaseDetail
  index: number
  onSelect: (index: number) => void
}) {
  const T = useText(LIBRARY_TEXT)
  const current = disease.images[index] ?? null

  return (
    <figure className="m-0 grid gap-2 xl:contents">
      <CoverImage
        src={current?.url ?? null}
        alt={disease.name}
        iconSize={56}
        className="aspect-video rounded-md md:aspect-[2/1] xl:absolute xl:inset-0 xl:-z-10 xl:aspect-auto xl:rounded-none"
      >
        {/* Đặt trên ảnh chỉ tag có nền riêng (DS 5.3). */}
        <SeverityPill
          severity={disease.severity}
          className="absolute top-5 left-5 max-xl:hidden"
        />
      </CoverImage>
      {current?.caption && (
        <figcaption className="m-0 px-1 type-footnote text-fg-subtlest [overflow-wrap:anywhere] xl:hidden">
          {current.caption}
        </figcaption>
      )}
      {disease.images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto p-0.5 xl:absolute xl:top-5 xl:right-5 xl:max-w-[calc(100%-12rem)] xl:gap-1.5 xl:rounded-lg xl:p-1.5 xl:glass">
          {disease.images.map((image, i) => (
            <button
              key={`${i}-${image.url}`}
              type="button"
              aria-pressed={i === index}
              aria-label={image.caption ?? T.IMAGE_LABEL(disease.name, i + 1)}
              onClick={() => onSelect(i)}
              className={cn(
                // Bo ngoài = bo ảnh nhỏ (md 16) + viền 2, để viền chọn ôm sát ảnh.
                "shrink-0 cursor-pointer rounded-[calc(var(--radius-md-v)+2px)] border-2 border-transparent outline-none",
                "transition-colors duration-[var(--dur-fast)] ease-standard focus-visible:ring-focus-brand",
                "aria-pressed:border-line-selected"
              )}
            >
              <CoverImage
                src={image.url}
                alt=""
                iconSize={20}
                className="size-16 rounded-md xl:size-13"
              />
            </button>
          ))}
        </div>
      )}
    </figure>
  )
}

/**
 * Loại cây, nhóm tác nhân, mức độ nguy hại (BR-06) dạng `InfoRow` (DS 7.9). `spread`: nhãn trái,
 * giá trị phải ở mọi bề rộng (thẻ thông tin cột phải từ 1280, Figma U8).
 */
function DiseaseInfo({
  disease,
  spread = false,
  hideSeverity = false,
}: {
  disease: DiseaseDetail
  spread?: boolean
  hideSeverity?: boolean
}) {
  const S = useText(DETAIL_SECTIONS)
  const pathogenGroups = useText(PATHOGEN_GROUP_LABEL)
  return (
    <InfoList>
      <InfoRow label={S.CROP} spread={spread}>
        {disease.crop.name}
      </InfoRow>
      <InfoRow label={S.PATHOGEN_GROUP} spread={spread}>
        {pathogenGroups[disease.pathogenGroup]}
      </InfoRow>
      {!hideSeverity && (
        <InfoRow label={S.SEVERITY} spread={spread}>
          <SeverityPill severity={disease.severity} />
        </InfoRow>
      )}
    </InfoList>
  )
}

/**
 * "Các bệnh liên quan" từ 1280 (BR-07; Figma U8): thẻ cột phải, tiêu đề dạng nhãn viết hoa, các
 * mục `row` cách nhau bằng đường liền.
 */
function RelatedCard({
  items,
  inert,
  className,
}: {
  items: DiseaseCardData[]
  inert?: boolean
  className?: string
}) {
  const S = useText(DETAIL_SECTIONS)
  return (
    <Card className={className} inert={inert}>
      <h3 className="m-0 type-label text-fg-subtle">{S.RELATED}</h3>
      <ul className="m-0 grid list-none p-0">
        {items.map((item) => (
          <li
            key={item.id}
            className="border-t border-line-subtlest py-3 first:border-t-0 first:pt-0 last:pb-0"
          >
            <DiseaseCard disease={item} variant="row" />
          </li>
        ))}
      </ul>
    </Card>
  )
}

/**
 * "Các bệnh liên quan" dưới 1280 (Figma M8): tiêu đề L2 trên nền trang, mỗi bệnh một thẻ có mục
 * `row` bên trong (từ 768 hai cột).
 */
function RelatedList({
  items,
  inert,
  className,
}: {
  items: DiseaseCardData[]
  inert?: boolean
  className?: string
}) {
  const S = useText(DETAIL_SECTIONS)
  return (
    <section inert={inert} className={cn("grid gap-3", className)}>
      <h3 className="m-0 type-section text-fg-strong">{S.RELATED}</h3>
      <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 md:grid-cols-2">
        {items.map((item) => (
          <li key={item.id} className="min-w-0">
            <Card className="h-full p-1 md:p-1">
              <DiseaseCard disease={item} variant="row" className="mx-0" />
            </Card>
          </li>
        ))}
      </ul>
    </section>
  )
}

/**
 * Khung chờ đúng hình (DS 7.15): từ 1280 thẻ ảnh lớn và cột phải (thẻ thông tin), dưới là hai
 * thẻ mục; dưới 1280 thẻ chính (ảnh, tên, mô tả) và thẻ nội dung.
 */
export function DiseaseDetailSkeleton() {
  const T = useText(LIBRARY_TEXT)
  return (
    <div role="status" aria-live="polite" className="grid grid-cols-1 gap-5 md:gap-6">
      <span className="sr-only">{T.LOADING}</span>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <Card className="gap-4 p-3 md:p-3 xl:hidden">
          <Skeleton className="aspect-video rounded-md" />
          <div className="grid gap-3 px-2 pb-2">
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-6 w-full" />
          </div>
        </Card>
        <Skeleton className="hidden min-h-120 rounded-2xl xl:block" />
        <Card className="hidden gap-3 xl:flex">
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-12 w-full rounded-full" />
        </Card>
      </div>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card className="gap-3">
          <Skeleton className="h-7 w-1/3" />
          <Skeleton className="h-20" />
        </Card>
        <Card className="hidden gap-3 xl:flex">
          <Skeleton className="h-7 w-1/3" />
          <Skeleton className="h-20" />
        </Card>
      </div>
    </div>
  )
}
