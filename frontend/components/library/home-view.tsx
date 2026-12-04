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

const TILE_GRID =
  "grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 lg:gap-6"

/**
 * S1 Trang chủ, hướng A (DS2-21, Dương đổi sang A ngày 1/12; specs `disease_library` US-05,
 * BR-12, BR-13, BR-15; design_system/screens/disease_library.md S1; hình
 * `01-trang-chu-huong-A.png`, bỏ câu "Bạn đang trồng cây gì?", hàng chip loại cây và thẻ "Ví dụ
 * kết quả"). Ba hàng cách nhau 32: hero, "Cách hoạt động", "Bệnh cây hay gặp" 4 thẻ. Chỉ gọi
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
 * Hero (card trắng bo 16, padding 40; lưới 7 + 5 từ 1024): trái là tag nổi bật, câu chính
 * `type-display` (thẻ `h1` của trang), mô tả `type-body-lg`, hai nút (Primary L "Chẩn đoán
 * ngay", Tertiary Gray L "Xem bệnh cây hay gặp"), dòng số liệu `text-fg-subtlest` có icon 16;
 * phải là ảnh cây bo 12 phủ kín cột. Dưới 1024 ảnh nằm dưới chữ, tỉ lệ 4:3. Số liệu chưa có
 * (đang tải, lỗi, bằng 0) thì bỏ mục đó, mục "Kết quả kèm độ tin cậy" luôn hiện.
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
    <section aria-labelledby="home-hero-title">
      <Card className="grid gap-6 rounded-2xl p-6 md:p-10 lg:grid-cols-12 lg:items-stretch lg:gap-8 lg:p-4 lg:pl-10">
        <div className="grid content-center gap-5 lg:col-span-7 lg:py-6">
          <Tag variant="highlight" className="justify-self-start">
            {T.HERO_TAG}
          </Tag>
          <h1
            id="home-hero-title"
            className="m-0 type-display text-fg max-md:type-h1 max-md:font-bold"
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
          <ul className="m-0 flex list-none flex-wrap items-center gap-x-5 gap-y-2 p-0">
            {stats.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="inline-flex items-center gap-1.5 type-body text-fg-subtlest"
              >
                <Icon aria-hidden className="size-4 text-icon-subtle" />
                {label}
              </li>
            ))}
            {loading && (
              <li aria-hidden>
                <Skeleton className="h-4 w-40" />
              </li>
            )}
          </ul>
        </div>
        {/* `max-md:w-full`: ô lưới có `aspect-ratio` không tự giãn theo cột mà suy bề rộng từ
         * `min-h-60` (240 → rộng 320), tràn card ở 390 và tràn trang ở 360 (lỗi có từ trước, sửa ở
         * đợt mobile). Đặt bề rộng thì chiều cao lấy max(4/3, 240). */}
        <div className="relative min-h-60 overflow-hidden rounded-xl max-lg:aspect-[4/3] max-md:w-full lg:col-span-5 lg:min-h-112">
          {/* Thẻ `img` (fe-coding-rules mục 3: bản tĩnh không dùng loader của next/image). Ảnh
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
        </div>
      </Card>
    </section>
  )
}

/**
 * "Cách hoạt động" (BR-13, luôn hiện): tiêu đề L2 + 3 card, mỗi card là ô số 40 nền
 * `bg-brand-subtle`, tiêu đề L3, mô tả `type-body text-fg-subtle`.
 */
function HowItWorks() {
  const T = useText(HOME_TEXT)
  return (
    <section aria-labelledby="home-how-title" className="grid gap-4">
      <h2 id="home-how-title" className="m-0 type-section text-fg">
        {T.HOW_TITLE}
      </h2>
      {/* Dưới 768: 3 card nối nhau bằng seam, card đầu có notch; vết lõm tô màu nền sage của
       * trang chủ (bộ mobile 03, DS2-33). */}
      <ol className="m-0 grid list-none grid-cols-1 gap-4 p-0 [--seam-bg:var(--surface-hero)] max-md:gap-(--seam-h) md:grid-cols-3 lg:gap-6">
        {T.HOW_STEPS.map((step, i) => (
          <li
            key={step.title}
            className={cn("min-w-0", i > 0 && "seam-before")}
          >
            <Card
              className={cn(
                "h-full flex-row items-start gap-4",
                i === 0 && "card-notch"
              )}
            >
              <span
                aria-hidden
                className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-subtle type-body font-bold text-fg tabular-nums"
              >
                {i + 1}
              </span>
              <div className="grid min-w-0 gap-1">
                <h3 className="m-0 type-subsection text-fg">{step.title}</h3>
                <p className="m-0 type-body text-fg-subtle">
                  {step.description}
                </p>
              </div>
            </Card>
          </li>
        ))}
      </ol>
    </section>
  )
}

/**
 * "Bệnh cây hay gặp" (US-01; BR-02, 03, 04, 08, 15): tiêu đề L2 + link "Xem tất cả"; 4 thẻ
 * `tile` một hàng (P6). Chưa có bệnh công khai thì ẩn cả hàng (BR-10).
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
      <div className={TILE_GRID} aria-hidden>
        {Array.from({ length: HOME_CARD_COUNT }, (_, i) => (
          <Card key={i} className="gap-3 p-3 md:p-3">
            <Skeleton className="aspect-video rounded-md" />
            <Skeleton className="mx-1 h-5 w-3/4" />
            <Skeleton className="mx-1 h-4 w-1/3" />
            <Skeleton className="mx-1 h-6 w-28 rounded-full" />
          </Card>
        ))}
      </div>
    )
  } else {
    body = (
      <ul className={cn("m-0 list-none p-0", TILE_GRID)}>
        {state.data.items.map((disease) => (
          <li key={disease.id} className="min-w-0">
            <DiseaseCard disease={disease} variant="tile" />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <section aria-labelledby="home-diseases-title" className="grid gap-4">
      <div className="flex items-center justify-between gap-4">
        <h2 id="home-diseases-title" className="m-0 type-section text-fg">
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
