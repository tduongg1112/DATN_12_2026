import * as React from "react"
import { cn } from "cn"

/**
 * Card (DS 7.8 bản v4, DS4-05): nền `surface` (giấy) trên nền trang Oat, **viền trắng mảnh và
 * bóng nhẹ**, bo 24, padding 24 (dưới 768 là 20) qua token `--space-card`. Hai khu dùng chung.
 * - `tone="inverse"`: thẻ nền Moss, chữ trắng, bo 28, cho **khối quan trọng nhất** của màn (kết
 *   quả, chỉ số chính, hướng dẫn); mỗi màn tối đa 1–2 thẻ. Nút bên trong dùng `accent`, `inverse`.
 * Card lồng trong card tự thành khối chìm (`surface-sunken`, bo 20) để còn tách lớp.
 * Header cách thân 16, footer cách thân 24 (căn phải, không kẻ viền).
 * - `interactive`: cả card là link hoặc nút; hover đổi sang `shadow-raised`, viền `border-line-strong`.
 * - `selected`: viền `border-line-selected`, nền `bg-brand-subtlest`.
 * - `highlight="ring"`: card nổi bật kiểu B (bước đang cần làm): viền 1.5 px
 *   `border-line-highlight` (Sprout) cộng vòng `shadow-card-highlight`. Kiểu A (dải đầu theo tone)
 *   dùng `CardBand` làm phần tử đầu tiên của card. Mỗi màn tối đa một card nổi bật.
 */
function Card({
  className,
  interactive = false,
  selected = false,
  highlight,
  tone,
  ...props
}: React.ComponentProps<"div"> & {
  interactive?: boolean
  selected?: boolean
  highlight?: "ring" | "brand"
  tone?: "inverse"
}) {
  return (
    <div
      data-slot="card"
      data-interactive={interactive || undefined}
      data-selected={selected || undefined}
      data-highlight={highlight}
      data-tone={tone}
      className={cn(
        "flex flex-col gap-4 p-(--space-card)",
        tone === "inverse"
          ? "relative overflow-hidden rounded-2xl bg-surface-inverse text-fg-inverse"
          : "rounded-xl border border-line-card bg-surface text-fg shadow-card",
        // Card lồng trong card: khối chìm bo 20 (DS 7.8), vì card không còn viền để tách.
        "in-data-[slot=card]:rounded-lg in-data-[slot=card]:border-transparent in-data-[slot=card]:bg-surface-sunken in-data-[slot=card]:shadow-none",
        interactive &&
          "cursor-pointer transition-[box-shadow,border-color] duration-[var(--dur-fast)] ease-standard outline-none hover:border-line-strong hover:shadow-raised focus-visible:ring-focus-brand",
        selected && "border-line-selected bg-brand-subtlest",
        highlight === "ring" &&
          "border-[1.5px] border-line-highlight shadow-card-highlight",
        highlight === "brand" &&
          "border-[1.5px] border-line-brand bg-brand-subtlest card-shimmer",
        className
      )}
      {...props}
    />
  )
}

type BandTone = "success" | "warning" | "danger" | "info" | "neutral"

const BAND_TONE: Record<BandTone, string> = {
  success: "bg-success-subtlest text-fg-success [&_svg]:text-icon-success",
  warning: "bg-warning-subtlest text-fg-warning [&_svg]:text-icon-warning",
  danger: "bg-danger-subtlest text-fg-danger [&_svg]:text-icon-danger",
  info: "bg-info-subtlest text-fg-info [&_svg]:text-icon-info",
  neutral: "bg-neutral-subtlest text-fg-subtle [&_svg]:text-icon-subtle",
}

/**
 * Dải đầu của card nổi bật kiểu A (DS 7.8 bản 2.1; card kết quả chẩn đoán): cao 48, nền
 * `bg-*-subtlest` theo tone, viền dưới `border-line-subtlest`; icon 20 và chữ weight 600 màu
 * tone; `aside` bên phải `text-fg-subtlest`. Đặt làm phần tử đầu tiên của `Card`: dải tự kéo
 * sát mép card (bù padding) và bo theo góc trên của card.
 */
function CardBand({
  tone,
  icon,
  aside,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  tone: BandTone
  icon?: React.ReactNode
  aside?: React.ReactNode
}) {
  return (
    <div
      data-slot="card-band"
      className={cn(
        "-mx-(--space-card) -mt-(--space-card) flex min-h-12 items-center gap-2 rounded-t-[calc(var(--radius-xl-v)-1px)] border-b border-line-subtlest px-(--space-card)",
        "[&_svg]:size-5 [&_svg]:shrink-0",
        BAND_TONE[tone],
        className
      )}
      {...props}
    >
      {icon}
      <span className="min-w-0 flex-1 truncate type-body font-medium">
        {children}
      </span>
      {aside && (
        <span className="shrink-0 type-body text-fg-subtlest">{aside}</span>
      )}
    </div>
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn("flex min-w-0 items-start gap-4", className)}
      {...props}
    />
  )
}

/**
 * Tiêu đề card theo cấp (DS 3.3 bản 2.1), **bắt buộc khai báo** (R3): `section` (L2
 * `type-section`) cho card đứng riêng trên trang; `subsection` (L3 `type-subsection`) cho card
 * nằm trong một nhóm có tiêu đề L2. Thẻ mặc định là `h2`; đổi bằng `as` khi cấu trúc trang cần.
 */
function CardTitle({
  className,
  as: Tag = "h2",
  level,
  ...props
}: React.ComponentProps<"h2"> & {
  as?: "h2" | "h3" | "h4" | "p"
  level: "section" | "subsection"
}) {
  return (
    <Tag
      data-slot="card-title"
      data-level={level}
      className={cn(
        "m-0",
        level === "section" ? "type-section" : "type-subsection",
        className
      )}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="card-description"
      className={cn("m-0 type-body text-fg-subtle", className)}
      {...props}
    />
  )
}

/** Nhóm tiêu đề + mô tả bên trái của header (mô tả cách tiêu đề 4, DS 7.8). */
function CardHeading({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-heading"
      className={cn("grid min-w-0 flex-1 gap-1", className)}
      {...props}
    />
  )
}

/** Một hành động bên phải header (link "Xem tất cả", nút Secondary Gray S…). */
function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn("ml-auto flex shrink-0 items-center", className)}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("grid min-w-0 gap-4", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "mt-2 flex flex-wrap items-center justify-end gap-2",
        className
      )}
      {...props}
    />
  )
}

export {
  Card,
  CardAction,
  CardBand,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardHeading,
  CardTitle,
}
export type { BandTone }
