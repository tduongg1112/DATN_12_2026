import Link from "next/link"
import { ChevronRight } from "lucide-react"

import { CoverImage } from "@/components/ds/cover-image"
import { SeverityPill } from "@/components/ds/severity-pill"
import { Tag } from "@/components/ds/status-tag"
import { Card } from "@/components/ui/card"
import { useText } from "@/lib/i18n"
import { LIBRARY_TEXT } from "@/lib/library/text"
import { diseaseDetailHref } from "@/lib/navigation"
import type { DiseaseCard as DiseaseCardData } from "@/lib/types/library"
import { cn } from "@/lib/utils"

type Variant = "row" | "tile" | "feature" | "entry"

interface DiseaseCardProps {
  disease: DiseaseCardData
  /**
   * Bản v4 (Figma U1, M1, U7, M7, U8, M8):
   * - `tile`: thẻ có ảnh trong lưới `/library`.
   * - `row`: mục "Các bệnh liên quan" của màn chi tiết.
   * - `feature`: thẻ lớn của trang chủ (bệnh đầu tiên), ảnh phủ kín, bảng chữ kính tối ở đáy.
   * - `entry`: thẻ ngang của trang chủ (các bệnh còn lại), ảnh nhỏ bên trái.
   */
  variant: Variant
  /** Cấp tiêu đề cho biến thể `tile` (mặc định `h3`; trang `/library` không có `h2` nên dùng `h2`). */
  headingAs?: "h2" | "h3"
  className?: string
}

/**
 * Liên kết đặt ở tên bệnh và phủ cả thẻ bằng `::after` (khối cha `relative`): cả thẻ bấm
 * được, trình đọc màn hình chỉ đọc tên bệnh. Focus bàn phím vẽ vòng trên khối cha.
 */
const STRETCHED_LINK =
  "outline-none after:absolute after:inset-0 after:content-['']"

/**
 * Nút tròn viền có mũi tên ở cuối thẻ (Figma U1, U7): chỉ để nhìn, cả thẻ đã là liên kết nên
 * ẩn với trình đọc màn hình và không nhận focus.
 */
function ChevronMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center rounded-full border border-line-subtle bg-white/40 text-icon",
        className
      )}
    >
      <ChevronRight className="size-4" />
    </span>
  )
}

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
export function DiseaseCard({
  disease,
  variant,
  headingAs = "h3",
  className,
}: DiseaseCardProps) {
  const href = diseaseDetailHref(disease.id)

  if (variant === "row") {
    // Mục "Các bệnh liên quan" (Figma U8, M8): ảnh vuông bo 16 (72 dưới 1280 khi mỗi bệnh là một
    // thẻ riêng, 56 trong thẻ cột phải từ 1280), tên 16, loại cây (từ 1280 chữ Leaf 13), mô tả 3
    // dòng 14.
    return (
      <div
        className={cn(
          "relative -mx-2 flex items-start gap-3 rounded-lg p-2",
          "transition-colors duration-[var(--dur-fast)] ease-standard hover:bg-item-hover has-[a:focus-visible]:ring-focus-brand",
          className
        )}
      >
        <CoverImage
          src={disease.coverImageUrl}
          alt={disease.name}
          iconSize={24}
          className="size-18 shrink-0 rounded-md xl:size-14"
        />
        <div className="grid min-w-0 gap-1 xl:gap-0.5">
          <h3 className="m-0 line-clamp-2 type-title text-fg-strong">
            <Link
              href={href}
              className={cn(STRETCHED_LINK, "after:rounded-lg")}
            >
              {disease.name}
            </Link>
          </h3>
          <p className="m-0 flex flex-wrap items-center gap-2 type-body-sm text-fg-subtlest xl:type-footnote xl:font-medium xl:text-fg-brand">
            <span>{disease.crop.name}</span>
            {disease.trending && <TrendingTag />}
          </p>
          {disease.summary && (
            <p className="m-0 line-clamp-3 type-body-sm text-fg-subtle">
              {disease.summary}
            </p>
          )}
        </div>
      </div>
    )
  }

  if (variant === "feature") {
    // Thẻ lớn (Figma U1, M1): ảnh phủ kín thẻ bo 28; hàng tag ở góc trên trái ("Đang phổ biến"
    // khi có, loại cây, mức nguy hại); bảng chữ kính tối ở đáy với tên và mô tả. Thẻ cao tối
    // thiểu 300 (từ 768 là 340), từ 1280 cao bằng cột danh sách bên cạnh; chữ dài thì thẻ cao lên.
    return (
      <Card
        interactive
        className={cn(
          "relative isolate h-full min-h-75 justify-between gap-6 overflow-hidden rounded-2xl p-3 has-[a:focus-visible]:ring-focus-brand md:min-h-85 md:p-4",
          className
        )}
      >
        <CoverImage
          src={disease.coverImageUrl}
          alt={disease.name}
          iconSize={56}
          className="absolute inset-0 -z-10 rounded-none"
        />
        <div className="flex flex-wrap gap-2">
          {disease.trending && <TrendingTag />}
          <Tag>{disease.crop.name}</Tag>
          <SeverityPill severity={disease.severity} />
        </div>
        {/* Kính tối là một lớp riêng xếp chồng bằng lưới: `backdrop-filter` biến phần tử thành khối
         * chứa của con `absolute`, đặt thẳng lên khối chữ thì liên kết phủ thẻ chỉ phủ được bảng
         * chữ. Khối chữ `isolate` để vẽ trên lớp kính mà không thành khối chứa. */}
        <div className="grid">
          <span
            aria-hidden
            className="col-start-1 row-start-1 rounded-lg glass-dark"
          />
          <div className="isolate col-start-1 row-start-1 grid gap-1.5 p-4 md:gap-2 md:p-5">
            <h3 className="m-0 line-clamp-2 type-section text-fg-inverse">
              <Link
                href={href}
                className={cn(STRETCHED_LINK, "after:rounded-2xl")}
              >
                {disease.name}
              </Link>
            </h3>
            {disease.summary && (
              <p className="m-0 line-clamp-2 type-body-sm text-fg-inverse-subtle">
                {disease.summary}
              </p>
            )}
          </div>
        </div>
      </Card>
    )
  }

  if (variant === "entry") {
    // Thẻ ngang (Figma U1, M1): ảnh 96 bo 16 (dưới 768 là 72); hàng tag ("Đang phổ biến" khi có,
    // loại cây nền tint, mức nguy hại), tên 18, mô tả một dòng (dưới 768 hai dòng); từ 768 có nút
    // tròn viền mũi tên ở cuối. Cả thẻ bấm được.
    return (
      <Card
        interactive
        className={cn(
          "relative h-full flex-row items-center gap-3 p-3 has-[a:focus-visible]:ring-focus-brand md:gap-4 md:p-4",
          className
        )}
      >
        <CoverImage
          src={disease.coverImageUrl}
          alt={disease.name}
          iconSize={24}
          className="size-18 shrink-0 rounded-md md:size-24"
        />
        <div className="grid min-w-0 flex-1 gap-1.5">
          <div className="flex flex-wrap gap-2">
            {disease.trending && <TrendingTag />}
            <Tag>{disease.crop.name}</Tag>
            <SeverityPill severity={disease.severity} />
          </div>
          <h3 className="m-0 line-clamp-2 type-title text-fg-strong md:type-subsection">
            <Link href={href} className={cn(STRETCHED_LINK, "after:rounded-xl")}>
              {disease.name}
            </Link>
          </h3>
          {disease.summary && (
            <p className="m-0 line-clamp-2 type-body-sm text-fg-subtle md:line-clamp-1">
              {disease.summary}
            </p>
          )}
        </div>
        <ChevronMark className="size-9 max-md:hidden" />
      </Card>
    )
  }

  // Thẻ `tile` (Figma U7, M7): thẻ bo 24 padding 12, ảnh bo 16 (3 : 2; dưới 768 là 9 : 4); phần
  // chữ lùi vào 4: tên, loại cây (từ 768 chữ Leaf 13), mô tả 3 dòng; đáy thẻ là tag mức nguy hại
  // và (từ 768) nút tròn mũi tên, ghim đáy để các thẻ cùng hàng thẳng nhau. Tag "Đang phổ biến"
  // nằm trên ảnh từ 768, dưới 768 xuống hàng tag cuối thẻ (Figma M7).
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
        className="aspect-[9/4] rounded-md md:aspect-[3/2]"
      >
        {disease.trending && (
          <TrendingTag className="absolute top-3 left-3 max-md:hidden" />
        )}
      </CoverImage>
      <div className="grid flex-1 content-start gap-1.5 px-1">
        {headingAs === "h2" ? (
          <h2 className="m-0 line-clamp-2 type-subsection text-fg-strong md:type-title">
            <Link href={href} className={cn(STRETCHED_LINK, "after:rounded-xl")}>
              {disease.name}
            </Link>
          </h2>
        ) : (
          <h3 className="m-0 line-clamp-2 type-subsection text-fg-strong md:type-title">
            <Link href={href} className={cn(STRETCHED_LINK, "after:rounded-xl")}>
              {disease.name}
            </Link>
          </h3>
        )}
        <p className="m-0 type-body-sm text-fg-subtlest md:type-footnote md:font-medium md:text-fg-brand">
          {disease.crop.name}
        </p>
        {disease.summary && (
          <p className="m-0 line-clamp-3 type-body-sm text-fg-subtle">
            {disease.summary}
          </p>
        )}
      </div>
      <div className="flex items-center gap-2 px-1 pb-1 md:pr-0 md:pb-0">
        <div className="flex min-w-0 flex-1 flex-wrap gap-2">
          {disease.trending && <TrendingTag className="md:hidden" />}
          <SeverityPill severity={disease.severity} />
        </div>
        <ChevronMark className="size-8 max-md:hidden" />
      </div>
    </Card>
  )
}
