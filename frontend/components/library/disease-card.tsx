import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import { CoverImage } from "@/components/ds/cover-image"
import { SeverityPill } from "@/components/ds/severity-pill"
import { Tag } from "@/components/ds/status-tag"
import { Card } from "@/components/ui/card"
import { useText } from "@/lib/i18n"
import { LIBRARY_TEXT } from "@/lib/library/text"
import { diseaseDetailHref } from "@/lib/navigation"
import type { DiseaseCard as DiseaseCardData } from "@/lib/types/library"
import { cn } from "@/lib/utils"

type Variant = "row" | "tile" | "feature" | "entry" | "compact"

interface DiseaseCardProps {
  disease: DiseaseCardData
  /**
   * tile: thẻ có ảnh trong lưới (`/library`). row: mục danh sách có ảnh 1:1 56 ("Các bệnh liên
   * quan"). Ba kiểu của trang chủ v3 (Figma U1, M1): `feature` thẻ lớn (bệnh đầu tiên, từ 1024),
   * `entry` dòng trong card danh sách (từ 1024), `compact` thẻ ngang có ảnh 76 (dưới 1024).
   */
  variant: Variant
  className?: string
}

/**
 * Liên kết đặt ở tên bệnh và phủ cả thẻ bằng `::after` (khối cha `relative`): cả thẻ bấm
 * được, trình đọc màn hình chỉ đọc tên bệnh. Focus bàn phím vẽ vòng trên khối cha.
 */
const STRETCHED_LINK =
  "outline-none after:absolute after:inset-0 after:content-['']"

/** Nhãn "Đang phổ biến" (BR-04): tag nổi bật (DS 7.6), không viết hoa toàn bộ. */
function TrendingTag({ className }: { className?: string }) {
  const T = useText(LIBRARY_TEXT)
  return (
    <Tag variant="highlight" className={className}>
      {T.TRENDING}
    </Tag>
  )
}

/**
 * Thẻ tin bệnh (BR-02: ảnh, tên bệnh, loại cây, mô tả ngắn), theo
 * design_system/screens/disease_library.md mục "Thẻ bệnh".
 */
export function DiseaseCard({ disease, variant, className }: DiseaseCardProps) {
  const href = diseaseDetailHref(disease.id)

  if (variant === "row") {
    return (
      <div
        className={cn(
          "relative -mx-2 flex items-start gap-3 rounded-md p-2",
          "transition-colors duration-[var(--dur-fast)] ease-standard hover:bg-item-hover has-[a:focus-visible]:ring-focus-brand",
          className
        )}
      >
        <CoverImage
          src={disease.coverImageUrl}
          alt={disease.name}
          iconSize={24}
          className="size-14 shrink-0 rounded-md"
        />
        <div className="grid min-w-0 gap-1">
          <h3 className="m-0 line-clamp-2 type-subsection text-fg">
            <Link
              href={href}
              className={cn(STRETCHED_LINK, "after:rounded-md")}
            >
              {disease.name}
            </Link>
          </h3>
          <p className="m-0 flex flex-wrap items-center gap-2 type-body text-fg-subtlest">
            <span>{disease.crop.name}</span>
            {disease.trending && <TrendingTag />}
          </p>
          {disease.summary && (
            <p className="m-0 line-clamp-2 type-body text-fg-subtle">
              {disease.summary}
            </p>
          )}
        </div>
      </div>
    )
  }

  if (variant === "feature") {
    // Thẻ lớn (Figma U1): ảnh bo 20 tỉ lệ ~2.1 : 1 có tag "Đang phổ biến"; dưới ảnh là tag mức
    // nguy hại, tên `type-h3 font-semibold`, loại cây (BR-02), mô tả 2 dòng.
    return (
      <Card
        interactive
        className={cn(
          "relative h-full gap-4 p-3 has-[a:focus-visible]:ring-focus-brand md:p-3",
          className
        )}
      >
        <CoverImage
          src={disease.coverImageUrl}
          alt={disease.name}
          iconSize={32}
          className="aspect-[21/10] rounded-lg"
        >
          {disease.trending && <TrendingTag className="absolute top-3 left-3" />}
        </CoverImage>
        <div className="grid content-start gap-2 px-3 pb-3">
          <SeverityPill severity={disease.severity} className="self-start justify-self-start" />
          <h3 className="m-0 line-clamp-2 type-h3 font-semibold text-fg-strong">
            <Link href={href} className={cn(STRETCHED_LINK, "after:rounded-xl")}>
              {disease.name}
            </Link>
          </h3>
          <p className="m-0 type-body text-fg-subtlest">{disease.crop.name}</p>
          {disease.summary && (
            <p className="m-0 line-clamp-2 type-body text-fg-subtle">
              {disease.summary}
            </p>
          )}
        </div>
      </Card>
    )
  }

  if (variant === "entry") {
    // Dòng trong card danh sách của trang chủ (Figma U1): ảnh 88 bo 16, tên L3 + tag mức nguy hại,
    // loại cây (+ "Đang phổ biến"), mô tả 1 dòng, mũi tên trang trí 40 nền chìm. Cả dòng bấm được.
    return (
      <div
        className={cn(
          "relative -mx-2 flex items-center gap-4 rounded-lg p-2",
          "transition-colors duration-[var(--dur-fast)] ease-standard hover:bg-item-hover has-[a:focus-visible]:ring-focus-brand",
          className
        )}
      >
        <CoverImage
          src={disease.coverImageUrl}
          alt={disease.name}
          iconSize={24}
          className="size-22 shrink-0 rounded-md"
        />
        <div className="grid min-w-0 flex-1 gap-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h3 className="m-0 line-clamp-2 type-subsection text-fg-strong">
              <Link href={href} className={cn(STRETCHED_LINK, "after:rounded-lg")}>
                {disease.name}
              </Link>
            </h3>
            <SeverityPill severity={disease.severity} />
          </div>
          <p className="m-0 flex flex-wrap items-center gap-2 type-body text-fg-subtlest">
            <span>{disease.crop.name}</span>
            {disease.trending && <TrendingTag />}
          </p>
          {disease.summary && (
            <p className="m-0 line-clamp-1 type-body text-fg-subtle">
              {disease.summary}
            </p>
          )}
        </div>
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-full bg-accent-bold text-fg-on-accent"
        >
          <ArrowUpRight className="size-4" />
        </span>
      </div>
    )
  }

  if (variant === "compact") {
    // Thẻ ngang (Figma M1): ảnh 76 bo 16, tên L3, loại cây, hàng tag ("Đang phổ biến", mức nguy hại).
    return (
      <Card
        interactive
        className={cn(
          "relative h-full flex-row items-center gap-3 p-3 has-[a:focus-visible]:ring-focus-brand md:p-3",
          className
        )}
      >
        <CoverImage
          src={disease.coverImageUrl}
          alt={disease.name}
          iconSize={24}
          className="size-19 shrink-0 rounded-md"
        />
        <div className="grid min-w-0 flex-1 gap-1">
          <h3 className="m-0 line-clamp-2 type-subsection text-fg-strong">
            <Link href={href} className={cn(STRETCHED_LINK, "after:rounded-xl")}>
              {disease.name}
            </Link>
          </h3>
          <p className="m-0 type-body text-fg-subtlest">{disease.crop.name}</p>
          <div className="mt-1 flex flex-wrap gap-2">
            {disease.trending && <TrendingTag />}
            <SeverityPill severity={disease.severity} />
          </div>
        </div>
      </Card>
    )
  }

  // Thẻ `tile` (DS 7.8 bản 2.1; v3 Figma U7, M7): card padding 12, ảnh 16:9 bo 8; phần chữ lùi vào 4, các dòng
  // cách nhau 6–8; tên L3 tối đa 2 dòng; loại cây 14 `text-fg-subtlest`; mô tả 2 dòng; tag mức
  // nguy hại ghim đáy để các thẻ cùng hàng thẳng nhau.
  return (
    <Card
      interactive
      className={cn(
        "relative h-full gap-3 p-3 has-[a:focus-visible]:ring-focus-brand md:p-3",
        className
      )}
    >
      <CoverImage
        src={disease.coverImageUrl}
        alt={disease.name}
        iconSize={32}
        className="aspect-video rounded-md max-md:aspect-[9/4]"
      >
        {/* Dưới 768 tag "Đang phổ biến" xuống hàng tag cuối thẻ (Figma M7). */}
        {disease.trending && (
          <TrendingTag className="absolute top-3 left-3 max-md:hidden" />
        )}
      </CoverImage>
      <div className="grid flex-1 content-start gap-1.5 px-1">
        <h3 className="m-0 line-clamp-2 type-subsection text-fg">
          <Link href={href} className={cn(STRETCHED_LINK, "after:rounded-xl")}>
            {disease.name}
          </Link>
        </h3>
        <p className="m-0 type-body text-fg-subtlest">{disease.crop.name}</p>
        {disease.summary && (
          <p className="m-0 line-clamp-2 type-body text-fg-subtle">
            {disease.summary}
          </p>
        )}
      </div>
      <div className="mx-1 mb-1 flex flex-wrap gap-2">
        {disease.trending && <TrendingTag className="md:hidden" />}
        <SeverityPill severity={disease.severity} />
      </div>
    </Card>
  )
}
