import * as React from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

import { Spinner } from "@/components/ds/spinner"

/**
 * Nút theo DS 7.1 bản v4 (DS4-04) và 4.3: **viên thuốc** ở mọi cỡ, S/M/L = 32/48/48.
 * Bốn cấp, mỗi màn tối đa một nút cấp 1:
 * - Cấp 1 `primary`: nền Sprout, chữ Moss, có bóng nhẹ. Trên nền tối dùng `accent` (cùng hình).
 * - Cấp 2 `secondary-brand`: nền Moss, chữ trắng.
 * - Cấp 3 `secondary-gray`, `tertiary-gray`, `tertiary-brand`: viền mảnh, nền trắng mờ. Trên nền
 *   tối dùng `inverse` (viền trắng).
 * - Cấp 4 `text`, `link`: chỉ chữ (`link` màu Leaf).
 * - Xoá: `primary-negative` nền Clay (nút xác nhận trong hộp thoại xoá), `secondary-negative`,
 *   `tertiary-negative`.
 * - `md` (mặc định) cao 52 dưới 768 và 48 từ 768; trong hàng tiêu đề trang (`PageHeader`) là 40.
 * - Dưới 768: vùng chạm tối thiểu 44 × 44 mở rộng bằng `::after`, không phóng to hình; nhấn thu
 *   về `scale(.98)`. Cỡ `sm` (32) hiện ở hàng hành động chính trên mobile thì thêm
 *   `BUTTON_TOUCH_CLASS` để lên L.
 * - Focus bàn phím dùng cùng vòng focus của trạng thái nhấn.
 */
const PRIMARY =
  "bg-accent-bold text-fg-on-accent shadow-btn-primary hover:bg-accent-bold-hover active:bg-accent-bold-pressed active:ring-focus-brand focus-visible:ring-focus-brand disabled:bg-disabled disabled:text-fg-disabled disabled:shadow-none"
const SECONDARY_BRAND =
  "bg-brand-bold text-fg-inverse hover:bg-brand-bold-hover active:bg-brand-bold-pressed active:ring-focus-brand focus-visible:ring-focus-brand disabled:bg-disabled disabled:text-fg-disabled"
const SECONDARY_GRAY =
  "border-line bg-white/55 text-fg-control hover:bg-white/90 active:bg-neutral active:ring-focus-neutral focus-visible:ring-focus-neutral disabled:border-line-disabled disabled:bg-transparent disabled:text-fg-disabled"
const TERTIARY_BRAND =
  "border-line-brand bg-white/55 text-fg-brand hover:border-line-brand-hover hover:text-fg-brand-hover active:ring-focus-brand focus-visible:ring-focus-brand disabled:border-line-disabled disabled:text-fg-disabled"
const TERTIARY_GRAY = SECONDARY_GRAY
const TEXT =
  "bg-transparent text-fg-control hover:bg-neutral-subtle-hover active:bg-neutral-subtle-pressed focus-visible:ring-focus-neutral disabled:bg-transparent disabled:text-fg-disabled"
const LINK =
  "bg-transparent px-2! text-fg-brand hover:bg-neutral-subtle-hover hover:text-fg-brand-hover active:bg-neutral-subtle-pressed focus-visible:ring-focus-brand disabled:bg-transparent disabled:text-fg-disabled"
const PRIMARY_NEGATIVE =
  "bg-danger-bold text-fg-inverse hover:bg-danger-bold-hover active:bg-danger-bold-pressed active:ring-focus-danger focus-visible:ring-focus-danger disabled:bg-disabled disabled:text-fg-disabled"
const SECONDARY_NEGATIVE =
  "bg-danger-subtle text-fg-danger hover:bg-danger-subtle-hover active:bg-danger-subtle-pressed active:ring-focus-danger focus-visible:ring-focus-danger disabled:bg-disabled disabled:text-fg-disabled"
const ACCENT =
  "bg-accent-bold text-fg-on-accent hover:bg-accent-bold-hover active:bg-accent-bold-pressed active:ring-focus-inverse focus-visible:ring-focus-inverse disabled:bg-white/10 disabled:text-fg-inverse-subtle"
const INVERSE =
  "border-white/40 bg-white/8 text-fg-inverse hover:bg-white/16 active:bg-white/24 active:ring-focus-inverse focus-visible:ring-focus-inverse disabled:border-white/20 disabled:text-fg-inverse-subtle"
const TERTIARY_NEGATIVE =
  "border-line-danger bg-white/55 text-fg-danger hover:border-line-danger-hover active:ring-focus-danger focus-visible:ring-focus-danger disabled:border-line-disabled disabled:text-fg-disabled"

const buttonVariants = cva(
  [
    "group/button relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-transparent whitespace-nowrap outline-none select-none",
    "transition-[background-color,border-color,color,box-shadow] duration-[var(--dur-fast)] ease-standard",
    // DS 5.4: vô hiệu `not-allowed`; đang xử lý và chặn thao tác `wait`.
    "disabled:not-aria-busy:cursor-not-allowed aria-busy:cursor-wait aria-disabled:not-aria-busy:cursor-not-allowed",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
    // Đang xử lý: spinner thay icon trái (DS 7.1).
    "[&>[data-slot=spinner]+svg]:hidden",
    // Vùng chạm 44 × 44 trên mobile (DS 4.3).
    "after:absolute after:top-1/2 after:left-1/2 after:size-full after:min-h-11 after:min-w-11 after:-translate-1/2 md:after:hidden",
    // Màn chạm: nhấn thu về 98%.
    "max-md:transition-[background-color,border-color,color,box-shadow,transform] max-md:active:scale-[.98]",
  ],
  {
    variants: {
      variant: {
        primary: PRIMARY,
        "secondary-brand": SECONDARY_BRAND,
        "secondary-gray": SECONDARY_GRAY,
        "tertiary-brand": TERTIARY_BRAND,
        "tertiary-gray": TERTIARY_GRAY,
        text: TEXT,
        link: LINK,
        "primary-negative": PRIMARY_NEGATIVE,
        "secondary-negative": SECONDARY_NEGATIVE,
        "tertiary-negative": TERTIARY_NEGATIVE,
        accent: ACCENT,
        inverse: INVERSE,
      },
      size: {
        sm: "h-8 px-3.5 type-footnote font-medium [&_svg:not([class*='size-'])]:size-4",
        md: "h-(--size-m-control) px-6 type-title md:h-12 in-data-[slot=page-header]:md:h-10 in-data-[slot=page-header]:md:px-5 in-data-[slot=page-header]:md:type-body in-data-[slot=page-header]:md:font-medium [&_svg:not([class*='size-'])]:size-4.5",
        lg: "h-12 px-6 type-title [&_svg:not([class*='size-'])]:size-5",
        "icon-sm": "size-8 [&_svg:not([class*='size-'])]:size-4",
        icon: "size-(--size-m-control-sm) md:size-10 [&_svg:not([class*='size-'])]:size-5",
        "icon-lg": "size-(--size-m-control-sm) md:size-12 [&_svg:not([class*='size-'])]:size-5",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
)

/**
 * Nâng nút cỡ `sm` (32) lên cỡ L của màn chạm khi hiện dưới 768: cao 48, padding 24, chữ 16
 * (ui-design-rules mục 2 "Control"). Dùng ở `className`.
 */
/**
 * Nút tiện ích nằm thẳng trên nền trang (đổi ngôn ngữ, chuông, quay lại; DS4-08): nền trắng mờ,
 * không viền, bóng thẻ. Dùng ở `className` của nút `secondary-gray`.
 */
const CANVAS_CONTROL_CLASS =
  "border-transparent bg-white/80 shadow-card hover:bg-white"

const BUTTON_TOUCH_CLASS =
  "max-md:h-(--size-m-control) max-md:px-6 max-md:type-title"

type ButtonProps = ButtonPrimitive.Props &
  VariantProps<typeof buttonVariants> & {
    /** Đang xử lý: spinner 16 thay icon trái, giữ chữ và bề rộng, chặn bấm lặp. */
    loading?: boolean
  }

function Button({
  className,
  variant,
  size,
  loading = false,
  onClick,
  children,
  ...props
}: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      data-variant={variant ?? "primary"}
      className={cn(buttonVariants({ variant, size, className }))}
      aria-busy={loading || undefined}
      aria-disabled={loading || props["aria-disabled"] || undefined}
      // Đang xử lý: giữ màu của kiểu (không vẽ như vô hiệu), chặn bấm lặp và chặn gửi form.
      onClick={loading ? (event) => event.preventDefault() : onClick}
      {...props}
    >
      {loading && <Spinner size={16} tone="current" />}
      {children}
    </ButtonPrimitive>
  )
}

export { Button, BUTTON_TOUCH_CLASS, CANVAS_CONTROL_CLASS, buttonVariants }
export type { ButtonProps }
