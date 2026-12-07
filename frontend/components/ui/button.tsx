import * as React from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

import { Spinner } from "@/components/ds/spinner"

/**
 * Nút theo DS 7.1 (7 kiểu + Negative) và 4.3 (cỡ S/M/L = 24/32/40).
 * - `md` (mặc định) là L trên mobile (< 768) và M từ 768 trở lên (DS 4.3).
 * - Mobile: vùng chạm tối thiểu 44 × 44 mở rộng bằng `::after`, không phóng to hình.
 * - Focus bàn phím dùng cùng vòng focus của trạng thái nhấn.
 * Kiểu: `primary`, `secondary-brand`, `secondary-gray`, `tertiary-brand`, `tertiary-gray`,
 * `text`, `link`, `primary-negative`, `secondary-negative`, `tertiary-negative`. (`primary-inverse`
 * thêm ở R1 cho hero tối của trang chủ đã xoá ở R3: trang chủ chốt hướng A, hero nền trắng.)
 * - Dưới 768 theo bộ mobile (DS2-33; `design_system/mobile/05` mục Nút): `md`, `lg` là viên thuốc
 *   cao 52, padding ngang 24; nút chỉ có icon là nút tròn 44; nhấn thu về `scale(.98)`. Cỡ `sm`
 *   giữ 24 (chỉ dùng từ 768); chỗ nào hiện trên mobile thì thêm `BUTTON_TOUCH_CLASS`.
 */
const PRIMARY =
  "bg-brand-bold text-fg-inverse shadow-btn-primary hover:bg-brand-bold-hover active:bg-brand-bold-pressed active:ring-focus-brand focus-visible:ring-focus-brand disabled:bg-brand-bold-disabled disabled:text-fg-inverse disabled:shadow-none"
const SECONDARY_BRAND =
  "bg-brand-subtle text-fg-brand hover:bg-brand-subtle-hover active:bg-brand-subtle-pressed active:ring-focus-brand focus-visible:ring-focus-brand disabled:bg-disabled disabled:text-fg-disabled"
const SECONDARY_GRAY =
  "bg-neutral text-fg-control hover:bg-neutral-hover active:bg-neutral-pressed active:ring-focus-neutral focus-visible:ring-focus-neutral disabled:bg-disabled disabled:text-fg-disabled"
const TERTIARY_BRAND =
  "border-line-brand bg-surface text-fg-brand hover:border-line-brand-hover hover:text-fg-brand-hover active:ring-focus-brand focus-visible:ring-focus-brand disabled:border-line-disabled disabled:text-fg-disabled"
const TERTIARY_GRAY =
  "border-line bg-surface text-fg-control shadow-btn hover:bg-neutral active:bg-neutral-hover active:ring-focus-neutral focus-visible:ring-focus-neutral disabled:border-line-disabled disabled:bg-surface disabled:text-fg-disabled disabled:shadow-none"
const TEXT =
  "bg-transparent text-fg-control hover:bg-neutral-subtle-hover active:bg-neutral-subtle-pressed focus-visible:ring-focus-neutral disabled:bg-transparent disabled:text-fg-disabled"
const LINK =
  "bg-transparent px-2! text-fg-brand hover:bg-neutral-subtle-hover hover:text-fg-brand-hover active:bg-neutral-subtle-pressed focus-visible:ring-focus-brand disabled:bg-transparent disabled:text-fg-disabled"
const PRIMARY_NEGATIVE =
  "bg-danger-bold text-fg-inverse hover:bg-danger-bold-hover active:bg-danger-bold-pressed active:ring-focus-danger focus-visible:ring-focus-danger disabled:bg-brand-bold-disabled disabled:text-fg-inverse"
const SECONDARY_NEGATIVE =
  "bg-danger-subtle text-fg-danger hover:bg-danger-subtle-hover active:bg-danger-subtle-pressed active:ring-focus-danger focus-visible:ring-focus-danger disabled:bg-disabled disabled:text-fg-disabled"
const TERTIARY_NEGATIVE =
  "border-line-danger bg-surface text-fg-danger hover:border-line-danger-hover active:ring-focus-danger focus-visible:ring-focus-danger disabled:border-line-disabled disabled:text-fg-disabled"

const buttonVariants = cva(
  [
    "group/button relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 border border-transparent whitespace-nowrap outline-none select-none",
    "transition-[background-color,border-color,color,box-shadow] duration-[var(--dur-fast)] ease-standard",
    // DS 5.4: vô hiệu `not-allowed`; đang xử lý và chặn thao tác `wait`.
    "disabled:not-aria-busy:cursor-not-allowed aria-busy:cursor-wait aria-disabled:not-aria-busy:cursor-not-allowed",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
    // Đang xử lý: spinner thay icon trái (DS 7.1).
    "[&>[data-slot=spinner]+svg]:hidden",
    // Vùng chạm 44 × 44 trên mobile (DS 4.3).
    "after:absolute after:top-1/2 after:left-1/2 after:size-full after:min-h-11 after:min-w-11 after:-translate-1/2 md:after:hidden",
    // Bộ mobile (07): nhấn thu về 98%.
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
      },
      size: {
        sm: "h-6 rounded-sm px-2 type-body font-medium [&_svg:not([class*='size-'])]:size-4",
        md: "h-(--size-m-control) rounded-md px-6 type-title max-md:rounded-full md:h-8 md:px-3 md:type-body md:font-medium [&_svg:not([class*='size-'])]:size-5",
        lg: "h-10 rounded-md px-4 type-title max-md:h-(--size-m-control) max-md:rounded-full max-md:px-6 [&_svg:not([class*='size-'])]:size-5",
        "icon-sm": "size-6 rounded-sm [&_svg:not([class*='size-'])]:size-4",
        icon: "size-(--size-m-control-sm) rounded-md max-md:rounded-full md:size-8 [&_svg:not([class*='size-'])]:size-5",
        "icon-lg":
          "size-10 rounded-md max-md:size-(--size-m-control-sm) max-md:rounded-full [&_svg:not([class*='size-'])]:size-5",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
)

/**
 * Nâng nút cỡ `sm` (24, chỉ dùng từ 768) lên cỡ nút của bộ mobile khi hiện dưới 768: viên thuốc
 * cao 52, padding 24, chữ 16 (ui-design-rules mục 2 "Control"; DS2-33). Dùng ở `className`.
 */
const BUTTON_TOUCH_CLASS =
  "max-md:h-(--size-m-control) max-md:rounded-full max-md:px-6 max-md:type-title"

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

export { Button, BUTTON_TOUCH_CLASS, buttonVariants }
export type { ButtonProps }
