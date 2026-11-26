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
 *
 * Tên kiểu cũ (`default`, `secondary`, `outline`, `ghost`, `destructive`, `accent`) là
 * **alias tạm** để màn chưa chuyển vẫn chạy (docs/ui_v2_migration.md mục 5). Code mới dùng
 * tên DS: `primary`, `secondary-gray`, `tertiary-gray`, `text`, `primary-negative`…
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
    "disabled:not-aria-busy:cursor-not-allowed aria-disabled:not-aria-busy:cursor-not-allowed aria-busy:cursor-wait",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
    // Đang xử lý: spinner thay icon trái (DS 7.1).
    "[&>[data-slot=spinner]+svg]:hidden",
    // Vùng chạm 44 × 44 trên mobile (DS 4.3).
    "after:absolute after:top-1/2 after:left-1/2 after:size-full after:min-h-11 after:min-w-11 after:-translate-1/2 md:after:hidden",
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
        // Alias tạm cho màn chưa chuyển (xoá ở U3)
        default: PRIMARY,
        secondary: SECONDARY_GRAY,
        outline: TERTIARY_GRAY,
        ghost: TEXT,
        destructive: PRIMARY_NEGATIVE,
        accent: SECONDARY_BRAND,
      },
      size: {
        sm: "h-6 rounded-sm px-2 type-body font-medium [&_svg:not([class*='size-'])]:size-4",
        md: "h-10 rounded-md px-4 type-title md:h-8 md:px-3 md:type-body md:font-medium [&_svg:not([class*='size-'])]:size-5",
        lg: "h-10 rounded-md px-4 type-title [&_svg:not([class*='size-'])]:size-5",
        "icon-sm": "size-6 rounded-sm [&_svg:not([class*='size-'])]:size-4",
        icon: "size-10 rounded-md md:size-8 [&_svg:not([class*='size-'])]:size-5",
        "icon-lg": "size-10 rounded-md [&_svg:not([class*='size-'])]:size-5",
        // Alias tạm: cỡ cũ 52 → M
        default:
          "h-10 rounded-md px-4 type-title md:h-8 md:px-3 md:type-body md:font-medium [&_svg:not([class*='size-'])]:size-5",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
)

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

export { Button, buttonVariants }
export type { ButtonProps }
