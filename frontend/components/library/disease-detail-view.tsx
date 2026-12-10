"use client"

import * as React from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { BookOpen, Camera, Info } from "lucide-react"

import { CoverImage } from "@/components/ds/cover-image"
import { InfoList, InfoRow } from "@/components/ds/info-row"
import { SeverityPill } from "@/components/ds/severity-pill"
import { EmptyState, ErrorState } from "@/components/ds/states"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useApiRequest } from "@/hooks/use-api-request"
import { useFitsViewport } from "@/hooks/use-fits-viewport"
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

/**
 * Phần hiển thị của trang chi tiết bệnh. Dùng chung cho trang của người dùng và trang xem
 * trước của quản trị (catalog BR-07, OQ-58), nên xem trước đúng như người dùng sẽ thấy.
 * `preview`: nút và liên kết không bấm được, nút chính không dính đáy.
 *
 * Bố cục (v3, Figma U8, M8; design_system/screens/disease_library.md S3): lưới 8 + 4, các card
 * cách nhau 16. Trái: card ảnh (padding 12, ảnh bo 20, dải ảnh nhỏ), card tên (tên `type-h2
 * font-extrabold`, tác nhân, mô tả `type-body-lg`), card nội dung (4 mục BR-06, tiêu đề L2, đoạn
 * `type-body-lg`), lưu ý "chỉ mang tính tham khảo". Phải: card thông tin có nút chính, card "Các
 * bệnh liên quan"; cột phải chỉ dính khi vừa khung nhìn (DS 6.5). Dưới 1024: ảnh, tag mức nguy
 * hại, tên, mô tả và hàng thông tin gộp **một card**; các mục nội dung cách nhau bằng đường liền;
 * "Các bệnh liên quan" là tiêu đề trên nền trang và mỗi bệnh một thẻ. Dưới 768 nút chính dính đáy
 * ngay trên dock (DS3-07).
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
  // Mục có giá trị null thì ẩn (BR-06).
  const sections: { title: string; text: string | null }[] = [
    { title: S.SYMPTOMS, text: disease.symptoms },
    { title: S.CAUSES, text: disease.causes },
    { title: S.PREVENTION, text: disease.prevention },
    { title: S.TREATMENT, text: disease.treatment },
  ]
  const visibleSections = sections.filter((s) => s.text)
  const hasRelated = disease.related.length > 0
  const [asideRef, sticky] = useFitsViewport<HTMLElement>()

  return (
    <div
      className={cn(
        "grid gap-4 lg:grid-cols-12 lg:items-start",
        // Mobile: chừa chỗ cho nút "Chẩn đoán cây của bạn" dính đáy (cao 40 + cách 24, `pb-16` theo thang DS 4.1).
        !preview && "pb-16 md:pb-0"
      )}
    >
      {/* Cột 7 : 5 ở 1024 – 1439, 8 : 4 từ 1440 (Figma U8): ở 1024 và 1280 cột 4/12 hẹp hơn nút
       * "Chẩn đoán cây của bạn" cỡ L (chữ không xuống dòng), card cột phải bị đẩy tràn trang. */}
      <div className="grid min-w-0 gap-4 lg:col-span-7 min-[90rem]:col-span-8">
        {/* Dưới 1024 ảnh và phần tên là một card; từ 1024 card này "tan" (`lg:contents`) để hai
         * khối bên trong thành hai card riêng (vẽ bằng lớp token vì không lồng `Card`). */}
        <Card className="gap-4 lg:contents">
          <div className="lg:rounded-xl lg:bg-surface lg:p-3">
            <Gallery disease={disease} />
          </div>
          <div className="grid gap-4 lg:rounded-xl lg:bg-surface lg:p-(--space-card)">
            <div className="grid gap-2">
              <SeverityPill
                severity={disease.severity}
                className="self-start justify-self-start lg:hidden"
              />
              <h2 className="m-0 type-h2 font-extrabold text-fg-strong">
                {disease.name}
              </h2>
              {disease.pathogen && (
                <p className="m-0 type-body text-fg-subtle">
                  {S.PATHOGEN}: <i>{disease.pathogen}</i>
                </p>
              )}
            </div>
            {disease.summary && (
              <p className="m-0 type-body-lg text-fg">{disease.summary}</p>
            )}
            <div className="grid gap-4 border-t border-line-subtlest pt-2 lg:hidden">
              <DiseaseInfo disease={disease} />
              <DiagnoseButton
                disease={disease}
                preview={preview}
                className={preview ? undefined : "hidden md:flex"}
              />
            </div>
          </div>
        </Card>
        {visibleSections.length > 0 && (
          // Các mục BR-06 gộp một card, tách bằng khoảng trắng (DS mục 1; Dương chốt 26/11);
          // dưới 1024 thêm đường liền giữa các mục (Figma M8).
          <Card className="gap-6 max-lg:gap-4">
            {visibleSections.map((section) => (
              <section
                key={section.title}
                className="grid gap-2 max-lg:border-t max-lg:border-line-subtlest max-lg:pt-4 max-lg:first:border-t-0 max-lg:first:pt-0"
              >
                <h3 className="m-0 type-section text-fg-strong">
                  {section.title}
                </h3>
                <p className="m-0 type-body-lg whitespace-pre-line text-fg">
                  {section.text}
                </p>
              </section>
            ))}
          </Card>
        )}
        <p className="m-0 flex items-start gap-2 px-1 type-footnote text-fg-subtlest">
          <Info aria-hidden className="mt-px size-4 shrink-0 text-icon-subtle" />
          {T.DISCLAIMER}
        </p>
        {hasRelated && (
          <RelatedList
            items={disease.related}
            inert={preview}
            className="lg:hidden"
          />
        )}
      </div>

      <aside
        ref={asideRef}
        className={cn(
          "hidden lg:col-span-5 lg:grid lg:gap-4 min-[90rem]:col-span-4",
          sticky && "lg:sticky lg:top-6"
        )}
      >
        <Card className="gap-5">
          <DiseaseInfo disease={disease} stacked />
          <DiagnoseButton disease={disease} preview={preview} />
        </Card>
        {hasRelated && <RelatedCard items={disease.related} inert={preview} />}
      </aside>

      {/* BR-09. Dưới 768: dính đáy ngay trên dock, không bị dock che (DS 6.2). */}
      {!preview && (
        <div className="fixed inset-x-4 bottom-[calc(84px+env(safe-area-inset-bottom,0px))] z-10 md:hidden">
          <DiagnoseButton disease={disease} />
        </div>
      )}
    </div>
  )
}

/** "Chẩn đoán cây của bạn" (BR-09): Primary L rộng hết, chọn sẵn loại cây của bệnh (OQ-05). */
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
        size="lg"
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

/** Ảnh 16:9 bo 20 và dải ảnh nhỏ 64 bo 16 khi có từ 2 ảnh (BR-06, BR-08). Tag mức nguy hại đặt
 * trên ảnh từ 1024; dưới 1024 tag nằm trên tên bệnh (Figma M8). */
function Gallery({ disease }: { disease: DiseaseDetail }) {
  const T = useText(LIBRARY_TEXT)
  const [index, setIndex] = React.useState(0)
  const current = disease.images[index] ?? null

  return (
    <div className="grid gap-2">
      <CoverImage
        src={current?.url ?? null}
        alt={current?.caption ?? disease.name}
        iconSize={56}
        className="aspect-video rounded-lg"
      >
        {/* Đặt trên ảnh chỉ tag có nền riêng (DS 5.3). */}
        <SeverityPill
          severity={disease.severity}
          className="absolute bottom-3 left-3 max-lg:hidden"
        />
      </CoverImage>
      {disease.images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto p-0.5">
          {disease.images.map((image, i) => (
            <button
              key={image.url}
              type="button"
              aria-pressed={i === index}
              aria-label={image.caption ?? T.IMAGE_LABEL(disease.name, i + 1)}
              onClick={() => setIndex(i)}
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
                className="size-16 rounded-md"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/** Loại cây, nhóm tác nhân, mức độ nguy hại (BR-06) dạng `InfoRow` (DS 7.9). */
function DiseaseInfo({
  disease,
  stacked = false,
}: {
  disease: DiseaseDetail
  stacked?: boolean
}) {
  const S = useText(DETAIL_SECTIONS)
  const pathogenGroups = useText(PATHOGEN_GROUP_LABEL)
  return (
    <InfoList>
      <InfoRow label={S.CROP} stacked={stacked}>
        {disease.crop.name}
      </InfoRow>
      <InfoRow label={S.PATHOGEN_GROUP} stacked={stacked}>
        {pathogenGroups[disease.pathogenGroup]}
      </InfoRow>
      <InfoRow label={S.SEVERITY} stacked={stacked}>
        <SeverityPill severity={disease.severity} />
      </InfoRow>
    </InfoList>
  )
}

/** "Các bệnh liên quan" (BR-07): mục danh sách có ảnh 1:1 56, cách nhau bằng đường liền. */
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
      <CardHeader>
        <CardTitle level="section" as="h3">
          {S.RELATED}
        </CardTitle>
      </CardHeader>
      <ul className="m-0 grid list-none p-0">
        {items.map((item) => (
          <li
            key={item.id}
            className="border-t border-line-subtlest py-2 first:border-t-0 first:pt-0 last:pb-0"
          >
            <DiseaseCard disease={item} variant="row" />
          </li>
        ))}
      </ul>
    </Card>
  )
}

/**
 * "Các bệnh liên quan" dưới 1024 (Figma M8): tiêu đề L2 trên nền trang, mỗi bệnh một thẻ có mục
 * `row` bên trong.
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
      <h3 className="m-0 px-1 type-section text-fg-strong">{S.RELATED}</h3>
      <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 md:grid-cols-2">
        {items.map((item) => (
          <li key={item.id} className="min-w-0">
            <Card className="h-full p-3 md:p-3">
              <DiseaseCard disease={item} variant="row" className="mx-0" />
            </Card>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Khung chờ đúng hình: ảnh, card tên, card nội dung; cột phải card thông tin (DS 7.15). */
export function DiseaseDetailSkeleton() {
  const T = useText(LIBRARY_TEXT)
  return (
    <div
      role="status"
      aria-live="polite"
      className="grid gap-4 lg:grid-cols-12 lg:items-start"
    >
      <span className="sr-only">{T.LOADING}</span>
      <div className="grid gap-4 lg:col-span-7 min-[90rem]:col-span-8">
        <Skeleton className="aspect-video rounded-xl" />
        <Card className="gap-3">
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-6 w-full" />
        </Card>
        <Card className="gap-3">
          <Skeleton className="h-7 w-1/3" />
          <Skeleton className="h-20" />
        </Card>
      </div>
      <Card className="hidden gap-3 lg:col-span-5 lg:flex min-[90rem]:col-span-4">
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-10 w-full" />
      </Card>
    </div>
  )
}
