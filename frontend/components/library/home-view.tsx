"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRight, BookOpen, Camera, ShieldCheck, Sprout } from "lucide-react"

import { ErrorState } from "@/components/ds/states"
import { Tag } from "@/components/ds/status-tag"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { type ApiRequestState, useApiRequest } from "@/hooks/use-api-request"
import type { Paginated } from "@/lib/api"
import { libraryApi } from "@/lib/api/library"
import { useDocumentTitle, useText } from "@/lib/i18n"
import { HOME_CARD_COUNT, HOME_TEXT, LIBRARY_TEXT } from "@/lib/library/text"
import { ROUTES } from "@/lib/navigation"
import type { DiseaseCard as DiseaseCardData } from "@/lib/types/library"
import { cn } from "@/lib/utils"

import { DiseaseCard } from "./disease-card"

/**
 * Ảnh hero: ruộng lúa xanh (Sasin Tipchai, Pixabay; Wikimedia Commons "Man rice paddy work.jpg",
 * CC0, không bắt buộc ghi công). Bản web 1068 × 1600 ở `public/images/home-hero.jpg`.
 */
const HERO_IMAGE = { src: "/images/home-hero.jpg", width: 1068, height: 1600 }

/** Bố cục "Bệnh cây hay gặp" từ 1024 (Figma U1): thẻ lớn 520 và card danh sách 592 ở màn 1440. */
const BENTO_GRID =
  "grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.14fr)]"

/**
 * S1 Trang chủ, hướng A (DS2-21, Dương đổi sang A ngày 1/12; specs `disease_library` US-05,
 * BR-12, BR-13, BR-15; design_system/screens/disease_library.md S1; hình
 * `01-trang-chu-huong-A.png`, bỏ câu "Bạn đang trồng cây gì?", hàng chip loại cây và thẻ "Ví dụ
 * kết quả"; bố cục v3 theo Figma U1, M1). Ba hàng cách nhau 32: hero, "Cách hoạt động", "Bệnh cây
 * hay gặp" (thẻ lớn + danh sách). Chỉ gọi
 * L1 (số loại cây) và L2 (4 thẻ và tổng số bệnh); mỗi khối có trạng thái riêng.
 */
export function HomeView() {
  const T = useText(HOME_TEXT)
  useDocumentTitle(T.PAGE_TITLE)
  const crops = useApiRequest("home-crops", (signal) =>
    libraryApi.crops(signal)
  )
  const diseases = useApiRequest("home-diseases", (signal) =>
    libraryApi.diseases({ page: 1, pageSize: HOME_CARD_COUNT }, signal)
  )

  return (
    <div className="grid grid-cols-1 gap-6 md:gap-8">
      <Hero
        cropCount={crops.data?.length}
        diseaseCount={diseases.data?.total}
        loading={
          (!crops.data && !crops.error) || (!diseases.data && !diseases.error)
        }
      />
      <HowItWorks />
      <CommonDiseases state={diseases} />
    </div>
  )
}

/**
 * Hero (v3, Figma U1, M1): từ 1024 là card chữ (padding 40) và ảnh cây thành **khối riêng** bo 28,
 * cao bằng card, chia khoảng 1.85 : 1. Trong card: tag nổi bật, câu chính `type-display` (thẻ
 * `h1` của trang), mô tả `type-body-lg`, hai nút (Primary L "Chẩn đoán ngay", Tertiary Gray L "Xem
 * bệnh cây hay gặp"), dòng số liệu (từ 768 là các viên nền chìm). Dưới 1024 ảnh nằm trong card, dưới
 * số liệu. Số liệu chưa có (đang tải, lỗi, bằng 0) thì bỏ mục đó, mục "Kết quả kèm độ tin cậy" luôn
 * hiện.
 */
function Hero({
  cropCount,
  diseaseCount,
  loading,
}: {
  cropCount: number | undefined
  diseaseCount: number | undefined
  loading: boolean
}) {
  const T = useText(HOME_TEXT)
  const stats = [
    cropCount ? { icon: Sprout, label: T.STAT_CROPS(cropCount) } : null,
    diseaseCount
      ? { icon: BookOpen, label: T.STAT_DISEASES(diseaseCount) }
      : null,
    { icon: ShieldCheck, label: T.STAT_CONFIDENCE },
  ].filter((s): s is { icon: typeof Sprout; label: string } => s !== null)

  return (
    <section
      aria-labelledby="home-hero-title"
      className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)]"
    >
      <Card className="justify-center gap-5 md:p-10">
        <Tag variant="highlight" className="self-start">
          {T.HERO_TAG}
        </Tag>
        <h1
          id="home-hero-title"
          className="m-0 type-display text-fg-strong max-md:type-h1"
        >
          {T.HERO_TITLE}
        </h1>
        <p className="m-0 max-w-[60ch] type-body-lg text-fg-subtle">
          {T.HERO_DESCRIPTION}
        </p>
        <div className="flex flex-wrap gap-3">
          <Button
            size="lg"
            nativeButton={false}
            render={<Link href={ROUTES.diagnose} />}
            className="max-md:w-full"
          >
            <Camera aria-hidden />
            {T.DIAGNOSE_NOW}
          </Button>
          <Button
            size="lg"
            variant="tertiary-gray"
            nativeButton={false}
            render={<Link href={ROUTES.library} />}
            className="max-md:w-full"
          >
            {T.SEE_LIBRARY}
          </Button>
        </div>
        <ul className="m-0 flex list-none flex-wrap items-center gap-x-5 gap-y-2 p-0 md:gap-2">
          {stats.map(({ icon: Icon, label }) => (
            <li
              key={label}
              className="inline-flex items-center gap-1.5 type-body text-fg-subtlest md:h-9 md:rounded-full md:bg-surface-sunken md:px-3.5 md:text-fg-subtle"
            >
              <Icon aria-hidden className="size-4 text-icon-subtle" />
              {label}
            </li>
          ))}
          {loading && (
            <li aria-hidden>
              <Skeleton className="h-4 w-40 md:h-9 md:rounded-full" />
            </li>
          )}
        </ul>
        <HeroPhoto className="aspect-[3/2] rounded-lg md:aspect-[16/9] lg:hidden" />
      </Card>
      <HeroPhoto className="min-h-108 rounded-xl max-lg:hidden" />
    </section>
  )
}

/** Ảnh hero. Thẻ `img` (fe-coding-rules mục 3: bản tĩnh không dùng loader của next/image); ảnh
 * trang trí, chữ bên cạnh đã nói đủ nên `alt=""`. */
function HeroPhoto({ className }: { className?: string }) {
  return (
    <div className={cn("relative w-full overflow-hidden", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={HERO_IMAGE.src}
        width={HERO_IMAGE.width}
        height={HERO_IMAGE.height}
        alt=""
        fetchPriority="high"
        className="absolute inset-0 size-full object-cover"
      />
    </div>
  )
}

/**
 * "Cách hoạt động" (BR-13, luôn hiện; v3, Figma U1, M1). Từ 768: tiêu đề L2 trên nền trang + 3
 * card, mỗi card có ô số 52 (bước 1 nền `bg-highlight`, bước sau nền chìm), tiêu đề L3, mô tả
 * `type-body text-fg-subtle`. Dưới 768: **một card** chứa tiêu đề và danh sách 3 bước, ô số 28.
 * Card vẽ bằng lớp token (`rounded-xl bg-surface p-(--space-card)`) vì khối đổi vai trò theo bề
 * rộng (cả khối là card dưới 768, từng bước là card từ 768).
 */
function HowItWorks() {
  const T = useText(HOME_TEXT)
  return (
    <section
      aria-labelledby="home-how-title"
      className="grid gap-4 max-md:rounded-xl max-md:bg-surface max-md:p-(--space-card)"
    >
      <h2 id="home-how-title" className="m-0 type-section text-fg-strong md:px-2">
        {T.HOW_TITLE}
      </h2>
      <ol className="m-0 grid list-none grid-cols-1 gap-5 p-0 md:grid-cols-3 md:gap-4">
        {T.HOW_STEPS.map((step, i) => (
          <li
            key={step.title}
            className="flex min-w-0 items-start gap-3 md:items-center md:gap-4 md:rounded-xl md:bg-surface md:p-6"
          >
            <span
              aria-hidden
              className={cn(
                "grid size-7 shrink-0 place-items-center rounded-full type-footnote font-semibold type-num md:size-13 md:type-section",
                i === 0
                  ? "bg-highlight text-fg-on-accent"
                  : "bg-surface-sunken text-fg-strong"
              )}
            >
              {i + 1}
            </span>
            <div className="grid min-w-0 gap-1">
              <h3 className="m-0 type-subsection text-fg-strong">
                {step.title}
              </h3>
              <p className="m-0 type-body text-fg-subtle">
                {step.description}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

/**
 * "Bệnh cây hay gặp" (US-01; BR-02, 03, 04, 08, 15; v3, Figma U1, M1): tiêu đề L2 + link "Xem
 * tất cả". Từ 1024: thẻ lớn cho bệnh đầu tiên (`feature`) + một card liệt kê các bệnh còn lại
 * (`entry`). Dưới 1024: mỗi bệnh một thẻ ngang (`compact`), từ 768 hai cột. Chưa có bệnh công khai
 * thì ẩn cả hàng (BR-10).
 */
function CommonDiseases({
  state,
}: {
  state: ApiRequestState<Paginated<DiseaseCardData>>
}) {
  const T = useText(LIBRARY_TEXT)
  if (state.data && (state.data.total === 0 || state.data.items.length === 0))
    return null

  let body: React.ReactNode
  if (state.error && !state.data) {
    body = <ErrorState message={state.error.message} onRetry={state.reload} />
  } else if (!state.data) {
    body = (
      <div className={BENTO_GRID} aria-hidden>
        <Card className="gap-3 p-3 md:p-3">
          <Skeleton className="aspect-[21/10] rounded-lg" />
          <Skeleton className="mx-3 h-6 w-3/4" />
          <Skeleton className="mx-3 mb-3 h-4 w-1/2" />
        </Card>
        <Card className="gap-4 max-lg:hidden">
          {Array.from({ length: HOME_CARD_COUNT - 1 }, (_, i) => (
            <div key={i} className="flex items-center gap-4">
              <Skeleton className="size-22 shrink-0 rounded-md" />
              <div className="grid flex-1 gap-2">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-1/3" />
              </div>
            </div>
          ))}
        </Card>
      </div>
    )
  } else {
    const [first, ...rest] = state.data.items
    body = (
      <>
        <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 md:grid-cols-2 lg:hidden">
          {state.data.items.map((disease) => (
            <li key={disease.id} className="min-w-0">
              <DiseaseCard disease={disease} variant="compact" />
            </li>
          ))}
        </ul>
        <div className={cn(BENTO_GRID, "max-lg:hidden")}>
          <DiseaseCard disease={first} variant="feature" />
          {rest.length > 0 && (
            <Card className="justify-center">
              <ul className="m-0 grid list-none gap-4 p-0">
                {rest.map((disease) => (
                  <li key={disease.id} className="min-w-0">
                    <DiseaseCard disease={disease} variant="entry" />
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </>
    )
  }

  return (
    <section aria-labelledby="home-diseases-title" className="grid gap-4">
      <div className="flex items-center justify-between gap-4 md:pl-2">
        <h2 id="home-diseases-title" className="m-0 type-section text-fg-strong">
          {T.SECTION_TITLE}
        </h2>
        <Button
          variant="link"
          nativeButton={false}
          render={<Link href={ROUTES.library} />}
        >
          {T.SEE_ALL}
          <ArrowRight aria-hidden className="size-4" />
        </Button>
      </div>
      {body}
    </section>
  )
}
