import Link from "next/link"

import { CoverImage } from "@/components/ds/cover-image"
import { SeverityPill } from "@/components/ds/severity-pill"
import { Tag } from "@/components/ds/status-tag"
import { Card } from "@/components/ui/card"
import { useText } from "@/lib/i18n"
import { LIBRARY_TEXT } from "@/lib/library/text"
import { diseaseDetailHref } from "@/lib/navigation"
import type { DiseaseCard as DiseaseCardData } from "@/lib/types/library"
import { cn } from "@/lib/utils"

type Variant = "row" | "tile"

interface DiseaseCardProps {
  disease: DiseaseCardData
  /**
   * tile: thẻ có ảnh trong lưới (DS 7.8 bản 2.1; `/library`, trang chủ). row: mục danh sách có
   * ảnh 1:1 56 (DS 7.10; "Các bệnh liên quan"). Kiểu `feature` (thẻ lớn của trang chủ v2) đã bỏ
   * ở R2c vì trang chủ hướng C dùng 4 thẻ `tile`.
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

  // Thẻ `tile` (DS 7.8 bản 2.1): card padding 12, ảnh 16:9 bo 8; phần chữ lùi vào 4, các dòng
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
        className="aspect-video rounded-md max-md:rounded-(--radius-m-thumb)"
      >
        {disease.trending && <TrendingTag className="absolute top-3 left-3" />}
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
      <SeverityPill
        severity={disease.severity}
        className="mx-1 mb-1 self-start"
      />
    </Card>
  )
}
