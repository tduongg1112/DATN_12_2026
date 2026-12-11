import * as React from "react"
import { cn } from "cn"

import { Label } from "./label"

/**
 * Cấu tạo một trường (DS 7.2): nhãn → cách 6 → ô nhập → cách 6 → dòng gợi ý hoặc lỗi
 * `type-footnote`. Dựng gọn từ `field` của shadcn (base-nova), chỉ giữ phần DS cần.
 */
function Field({
  className,
  invalid = false,
  ...props
}: React.ComponentProps<"div"> & { invalid?: boolean }) {
  return (
    <div
      role="group"
      data-slot="field"
      data-invalid={invalid || undefined}
      className={cn("grid min-w-0 gap-1.5", className)}
      {...props}
    />
  )
}

/** Nhóm các trường dọc, cách nhau 20 (DS 8 "Biểu mẫu"). */
function FieldGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-group"
      className={cn("grid gap-5", className)}
      {...props}
    />
  )
}

function FieldLabel(props: React.ComponentProps<typeof Label>) {
  return <Label data-slot="field-label" {...props} />
}

/** Dòng gợi ý dưới ô: `type-footnote text-fg-subtlest`. */
function FieldDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="field-description"
      className={cn("m-0 type-footnote text-fg-subtlest", className)}
      {...props}
    />
  )
}

/** Dòng lỗi dưới ô: `type-footnote text-fg-danger`. Không có lỗi thì không hiện. */
function FieldError({
  className,
  children,
  ...props
}: React.ComponentProps<"p">) {
  if (!children) return null
  return (
    <p
      data-slot="field-error"
      aria-live="polite"
      className={cn("m-0 type-footnote text-fg-danger", className)}
      {...props}
    >
      {children}
    </p>
  )
}

/** Bộ đếm ký tự ở góc phải dưới ô (DS 7.2, textarea có giới hạn). */
function FieldCounter({
  value,
  max,
  className,
}: {
  value: number
  max: number
  className?: string
}) {
  return (
    <p
      aria-hidden
      className={cn(
        "m-0 justify-self-end type-footnote tabular-nums",
        value > max ? "text-fg-danger" : "text-fg-subtlest",
        className
      )}
    >
      {value}/{max}
    </p>
  )
}

export {
  Field,
  FieldCounter,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
}
