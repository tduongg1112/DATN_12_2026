import Link from "next/link"

import { CoverImage } from "@/components/ds/cover-image"
import { SeverityPill } from "@/components/ds/severity-pill"
import { Tag } from "@/components/ds/status-tag"
import { Card } from "@/components/ui/card"
import { LIBRARY_TEXT } from "@/lib/library/text"
import { diseaseDetailHref } from "@/lib/navigation"
import type { DiseaseCard as DiseaseCardData } from "@/lib/types/library"
import { cn } from "@/lib/utils"

type Variant = "feature" | "row" | "tile"

interface DiseaseCardProps {
  disease: DiseaseCardData
  /**
   * feature: thẻ có ảnh lớn (thẻ đầu trang chủ). tile: thẻ có ảnh trong lưới (DS 7.8).
   * row: mục danh sách có ảnh 1:1 56 (DS 7.10).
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
  return (
    <Tag variant="highlight" className={className}>
      {LIBRARY_TEXT.TRENDING}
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
          <h3 className="m-0 line-clamp-2 type-title text-fg">
            <Link href={href} className={cn(STRETCHED_LINK, "after:rounded-md")}>
              {disease.name}
            </Link>
          </h3>
          <p className="m-0 flex flex-wrap items-center gap-2 type-footnote text-fg-subtlest">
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

  const feature = variant === "feature"
  return (
    <Card
      interactive
      className={cn(
        "relative h-full gap-2 p-4 md:p-4 has-[a:focus-visible]:ring-focus-brand",
        className
      )}
    >
      <CoverImage
        src={disease.coverImageUrl}
        alt={disease.name}
        iconSize={feature ? 48 : 32}
        className="mb-2 aspect-video rounded-md"
      >
        {disease.trending && (
          <TrendingTag className="absolute top-3 left-3" />
        )}
      </CoverImage>
      {feature && <SeverityPill severity={disease.severity} className="self-start" />}
      <h3
        className={cn(
          "m-0 text-fg",
          feature ? "type-h4" : "line-clamp-2 type-title"
        )}
      >
        <Link href={href} className={cn(STRETCHED_LINK, "after:rounded-xl")}>
          {disease.name}
        </Link>
      </h3>
      <p className="m-0 type-footnote text-fg-subtlest">{disease.crop.name}</p>
      {disease.summary && (
        <p
          className={cn(
            "m-0 type-body text-fg-subtle",
            feature ? "line-clamp-3" : "line-clamp-2"
          )}
        >
          {disease.summary}
        </p>
      )}
      {!feature && (
        <SeverityPill severity={disease.severity} className="mt-auto self-start" />
      )}
    </Card>
  )
}
