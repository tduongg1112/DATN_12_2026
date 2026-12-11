"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRight, ScanLine, ShieldCheck } from "lucide-react"

import { PageHeader } from "@/components/ds/page-header"
import { ErrorState } from "@/components/ds/states"
import { Tag } from "@/components/ds/status-tag"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { type ApiRequestState, useApiRequest } from "@/hooks/use-api-request"
import type { Paginated } from "@/lib/api"
import { libraryApi } from "@/lib/api/library"
import { useDocumentTitle, useLocale, useText } from "@/lib/i18n"
import { formatCount } from "@/lib/i18n/format"
import { HOME_CARD_COUNT, HOME_TEXT, LIBRARY_TEXT } from "@/lib/library/text"
import { ROUTES } from "@/lib/navigation"
import type { DiseaseCard as DiseaseCardData } from "@/lib/types/library"
import { cn } from "@/lib/utils"

import { DiseaseCard } from "./disease-card"

/**
 * Ảnh hero: ruộng ngô do Dương cung cấp (11/12). Bản web 1000 × 1333 ở
 * `public/images/home-hero-v4.jpg`.
 */
const HERO_IMAGE = { src: "/images/home-hero-v4.jpg", width: 1000, height: 1333 }

/** "Bệnh cây hay gặp" từ 1280 (Figma U1): thẻ lớn 440 và cột thẻ ngang 640 ở màn 1440. */
const BENTO_GRID =
  "grid grid-cols-1 gap-3 md:gap-4 xl:grid-cols-[minmax(0,11fr)_minmax(0,16fr)] xl:gap-6"

/**
 * S1 Trang chủ, hướng A (DS2-21; specs `disease_library` US-05, BR-12, BR-13, BR-15;
 * design_system/screens/disease_library.md S1), bố cục v4 theo Figma U1, M1. Hàng tiêu đề trang
 * "Trang chủ" (DS4-08; dưới 768 khung M1 không có hàng này nên chỉ giữ cho trình đọc màn hình),
 * rồi ba khối cách nhau 24 (mobile 20): hero, "Cách hoạt động", "Bệnh cây hay gặp". Chỉ gọi L1
 * (số loại cây) và L2 (4 thẻ và tổng số bệnh); mỗi khối có trạng thái riêng.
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
    <>
      <PageHeader title={T.PAGE_TITLE} className="max-md:sr-only" />
      <div className="grid grid-cols-1 gap-5 md:gap-6">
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
    </>
  )
}

/**
 * Hero (v4, Figma U1, M1): **một thẻ** bo 28 phủ quầng Sprout (`wash-sprout`). Cột chữ: tag trắng
 * có icon, câu chính `type-display` (`h2`; dưới 768 `type-h1`), mô tả, hai nút (cấp 1 "Chẩn đoán
 * ngay" có mũi tên phải, cấp 3 "Xem bệnh cây hay gặp"; dưới 768 rộng hết, nút chính ở trên), đường
 * kẻ mảnh rồi hàng số liệu (số `type-figure`, đơn vị nhỏ bên cạnh). Ảnh bo 20 nằm trong thẻ: từ
 * 1280 bên phải, cao hết thẻ; dưới 1280 nằm dưới cột chữ. Trên ảnh là nhãn kính tối "Kết quả kèm
 * độ tin cậy" (luôn hiện). Số liệu chưa có (đang tải, lỗi, bằng 0) thì bỏ mục đó.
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
  const locale = useLocale()
  const stats = [
    cropCount ? { n: cropCount, unit: T.STAT_CROPS_UNIT(cropCount) } : null,
    diseaseCount
      ? { n: diseaseCount, unit: T.STAT_DISEASES_UNIT(diseaseCount) }
      : null,
  ].filter((s): s is { n: number; unit: string } => s !== null)
  const showStats = stats.length > 0 || loading

  return (
    <section aria-labelledby="home-hero-title">
      <Card className="gap-1 rounded-2xl p-2 wash-sprout md:gap-3 md:p-3 xl:grid xl:grid-cols-[minmax(0,566fr)_minmax(0,500fr)]">
        <div className="flex min-w-0 flex-col gap-5 px-3 pt-4 pb-5 md:p-6 xl:gap-8 xl:pt-9 xl:pr-7 xl:pb-7 xl:pl-9">
          <div className="grid justify-items-start gap-4 md:gap-5">
            <Tag variant="plain">
              <ScanLine aria-hidden className="mr-1.5 inline align-[-2px]" />
              {T.HERO_TAG}
            </Tag>
            <h2
              id="home-hero-title"
              className="m-0 type-display text-fg-strong max-md:type-h1"
            >
              {T.HERO_TITLE}
            </h2>
            <p className="m-0 max-w-[60ch] type-body-lg text-fg-subtle">
              {T.HERO_DESCRIPTION}
            </p>
            <div className="flex w-full flex-col gap-3 pt-1 md:w-auto md:flex-row md:flex-wrap md:pt-2">
              <Button nativeButton={false} render={<Link href={ROUTES.diagnose} />}>
                {T.DIAGNOSE_NOW}
                <ArrowRight aria-hidden />
              </Button>
              <Button
                variant="tertiary-gray"
                nativeButton={false}
                render={<Link href={ROUTES.library} />}
              >
                {T.SEE_LIBRARY}
              </Button>
            </div>
          </div>
          {showStats && (
            <div className="mt-auto grid gap-4 border-t border-line-subtle pt-4 md:pt-5">
              <ul className="m-0 flex list-none flex-wrap items-end gap-x-7 gap-y-3 p-0 md:gap-x-9">
                {stats.map(({ n, unit }) => (
                  <li key={unit} className="flex items-baseline gap-2.5">
                    <span className="type-kpi text-fg-strong md:type-figure">
                      {formatCount(n, locale)}
                    </span>
                    <span className="type-body-sm text-fg-subtlest">{unit}</span>
                  </li>
                ))}
                {loading && (
                  <li aria-hidden>
                    <Skeleton className="h-11 w-40 md:h-15" />
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>
        <div className="relative aspect-[4/3] min-w-0 overflow-hidden rounded-lg md:aspect-[21/9] xl:aspect-auto xl:min-h-108">
          {/* Thẻ `img` (fe-coding-rules mục 3: bản tĩnh không dùng loader của next/image); ảnh
           * trang trí, chữ bên cạnh đã nói đủ nên `alt=""`. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={HERO_IMAGE.src}
            width={HERO_IMAGE.width}
            height={HERO_IMAGE.height}
            alt=""
            fetchPriority="high"
            className="absolute inset-0 size-full object-cover"
          />
          <p className="absolute bottom-3 left-3 m-0 flex items-center gap-3 rounded-lg py-3 pr-4 pl-3 glass-dark type-body font-medium md:bottom-4 md:left-4">
            <span
              aria-hidden
              className="grid size-10 shrink-0 place-items-center rounded-full bg-highlight text-fg-on-accent"
            >
              <ShieldCheck className="size-5" />
            </span>
            {T.STAT_CONFIDENCE}
          </p>
        </div>
      </Card>
    </section>
  )
}

/**
 * "Cách hoạt động" (BR-13, luôn hiện; v4, Figma U1, M1): **một thẻ nền Moss** (`wash-leaf`). Từ
 * 1280: tiêu đề bên trái rồi 3 bước trong một hàng; 768–1279: tiêu đề trên, 3 bước một hàng; dưới
 * 768: các bước xếp dọc, số bên trái. Số "01 02 03" màu Sprout nét thường; các bước ngăn bằng vạch
 * mảnh trắng mờ (dọc từ 768, ngang dưới 768).
 */
function HowItWorks() {
  const T = useText(HOME_TEXT)
  return (
    <section aria-labelledby="home-how-title">
      <Card
        tone="inverse"
        className="gap-5 p-6 wash-leaf md:gap-6 md:p-8 xl:flex-row xl:gap-7"
      >
        <h2
          id="home-how-title"
          className="m-0 type-section text-fg-inverse md:type-h2 xl:w-50 xl:shrink-0"
        >
          {T.HOW_TITLE}
        </h2>
        <ol className="m-0 grid min-w-0 flex-1 list-none grid-cols-1 p-0 md:grid-cols-3 md:gap-7">
          {T.HOW_STEPS.map((step, i) => (
            <li
              key={step.title}
              className={cn(
                "flex min-w-0 items-start gap-4 border-white/14 max-md:not-first:mt-4 max-md:not-first:border-t max-md:not-first:pt-4",
                "md:flex-col md:gap-2.5 md:border-l md:pl-7 md:first:border-l-0 md:first:pl-0 xl:first:border-l xl:first:pl-7"
              )}
            >
              <span
                aria-hidden
                className="w-12 shrink-0 type-kpi text-highlight md:w-auto"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="grid min-w-0 gap-1 max-md:pt-1 md:gap-2">
                <h3 className="m-0 type-title text-fg-inverse">
                  {step.title}
                </h3>
                <p className="m-0 type-body-sm text-fg-inverse-subtle">
                  {step.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Card>
    </section>
  )
}

/**
 * "Bệnh cây hay gặp" (US-01; BR-02, 03, 04, 08, 15; v4, Figma U1, M1): tiêu đề + link "Xem tất
 * cả". Bệnh đầu tiên là thẻ lớn ảnh phủ kín (`feature`), các bệnh còn lại là thẻ ngang riêng xếp
 * dọc (`entry`); từ 1280 hai cột bằng đáy, dưới 1280 thẻ lớn ở trên. Chưa có bệnh công khai thì
 * ẩn cả khối (BR-10).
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
        <Skeleton className="min-h-75 rounded-2xl md:min-h-85" />
        <div className="grid gap-3 md:gap-4">
          {Array.from({ length: HOME_CARD_COUNT - 1 }, (_, i) => (
            <Card key={i} className="flex-row items-center gap-3 p-3 md:gap-4 md:p-4">
              <Skeleton className="size-18 shrink-0 rounded-md md:size-24" />
              <div className="grid flex-1 gap-2">
                <Skeleton className="h-6.5 w-40 rounded-full" />
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </Card>
          ))}
        </div>
      </div>
    )
  } else {
    const [first, ...rest] = state.data.items
    body = (
      <div className={BENTO_GRID}>
        <DiseaseCard disease={first} variant="feature" />
        {rest.length > 0 && (
          <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 md:gap-4">
            {rest.map((disease) => (
              <li key={disease.id} className="min-w-0">
                <DiseaseCard disease={disease} variant="entry" />
              </li>
            ))}
          </ul>
        )}
      </div>
    )
  }

  return (
    <section aria-labelledby="home-diseases-title" className="grid gap-4 pt-1 md:pt-2">
      <div className="flex items-center justify-between gap-4">
        <h2
          id="home-diseases-title"
          className="m-0 type-section text-fg-strong md:type-h2"
        >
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
