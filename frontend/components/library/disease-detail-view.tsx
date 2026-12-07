"use client"

import * as React from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { BookOpen } from "lucide-react"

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
 * Bố cục (DS 8 bản 2.1, design_system/screens/disease_library.md S3): lưới 8 + 4. Trái: ảnh,
 * card tên (tên `type-h2 font-bold`, mô tả `type-body-lg`), card nội dung (4 mục BR-06, tiêu đề
 * L2 cách nhau 32, đoạn `type-body-lg`). Phải: card thông tin có nút chính, card "Các bệnh liên
 * quan"; cột phải chỉ dính khi vừa khung nhìn (DS 6.5). Dưới 1024: một cột, hàng thông tin nằm
 * trong card tên; dưới 768 nút chính dính đáy ngay trên dock.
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
        "grid gap-4 lg:grid-cols-12 lg:items-start lg:gap-6",
        // Mobile: chừa chỗ cho nút "Chẩn đoán cây của bạn" dính đáy (cao 40 + cách 24, `pb-16` theo thang DS 4.1).
        !preview && "pb-16 md:pb-0"
      )}
    >
      {/* Dưới 768: các card nối nhau bằng seam, card đầu có notch (bộ mobile 03, DS2-33). */}
      <div className="grid min-w-0 gap-4 max-md:gap-(--seam-h) lg:col-span-8 lg:gap-6">
        <Gallery disease={disease} />
        <Card className="card-notch">
          <div className="grid gap-1">
            <h2 className="m-0 type-h2 font-bold text-fg">{disease.name}</h2>
            {disease.pathogen && (
              <p className="m-0 type-body text-fg-subtle">
                {S.PATHOGEN}: <i>{disease.pathogen}</i>
              </p>
            )}
          </div>
          {disease.summary && (
            <p className="m-0 type-body-lg text-fg">{disease.summary}</p>
          )}
          <div className="grid gap-4 lg:hidden">
            <DiseaseInfo disease={disease} />
            <DiagnoseButton
              disease={disease}
              preview={preview}
              className={preview ? undefined : "hidden md:flex"}
            />
          </div>
        </Card>
        {visibleSections.length > 0 && (
          // Các mục BR-06 gộp một card, tách bằng khoảng trắng (DS mục 1; Dương chốt 26/11).
          <Card className="seam-before gap-8">
            {visibleSections.map((section) => (
              <section key={section.title} className="grid gap-4">
                <h3 className="m-0 type-section text-fg">{section.title}</h3>
                <p className="m-0 type-body-lg whitespace-pre-line text-fg">
                  {section.text}
                </p>
              </section>
            ))}
          </Card>
        )}
        {hasRelated && (
          <RelatedCard
            items={disease.related}
            inert={preview}
            className="seam-before lg:hidden"
          />
        )}
        <p className="m-0 type-footnote text-fg-subtlest">{T.DISCLAIMER}</p>
      </div>

      <aside
        ref={asideRef}
        className={cn(
          "hidden lg:col-span-4 lg:grid lg:gap-6",
          sticky && "lg:sticky lg:top-[calc(var(--size-topbar)+24px)]"
        )}
      >
        <Card>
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
        {T.DIAGNOSE_YOUR_PLANT}
      </Button>
    </div>
  )
}

/** Ảnh 16:9 và dải ảnh nhỏ 64 khi có từ 2 ảnh (BR-06, BR-08). */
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
        className="aspect-video max-md:rounded-(--radius-m-card)"
      >
        {/* Đặt trên ảnh chỉ tag có nền riêng (DS 5.3). */}
        <SeverityPill
          severity={disease.severity}
          className="absolute bottom-3 left-3"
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
                "shrink-0 cursor-pointer rounded-md border-2 border-transparent outline-none",
                "transition-colors duration-[var(--dur-fast)] ease-standard focus-visible:ring-focus-brand",
                "aria-pressed:border-line-selected"
              )}
            >
              <CoverImage
                src={image.url}
                alt=""
                iconSize={20}
                className="size-16 rounded-sm"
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

/** Khung chờ đúng hình: ảnh, card tên, card nội dung; cột phải card thông tin (DS 7.15). */
export function DiseaseDetailSkeleton() {
  const T = useText(LIBRARY_TEXT)
  return (
    <div
      role="status"
      aria-live="polite"
      className="grid gap-4 lg:grid-cols-12 lg:items-start lg:gap-6"
    >
      <span className="sr-only">{T.LOADING}</span>
      <div className="grid gap-4 lg:col-span-8 lg:gap-6">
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
      <Card className="hidden gap-3 lg:col-span-4 lg:flex">
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-10 w-full" />
      </Card>
    </div>
  )
}
