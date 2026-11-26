import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "cn"

/**
 * Lớp dùng chung cho ô nhập (DS 7.2): bo 8, nền `bg-field`, viền `border-line`, padding
 * ngang 12. Hover và focus viền `border-line-focus` (focus thêm `ring-focus-brand`); lỗi
 * (`aria-invalid`) viền `border-line-danger`; vô hiệu nền `bg-field-disabled`; chỉ đọc nền
 * `surface-subtle`. Mobile (< 768) chữ 16px để iOS không tự phóng to (DS 3.3).
 */
export const FIELD_CONTROL_CLASS = cn(
  "w-full min-w-0 rounded-md border border-line bg-field px-3 text-fg outline-none",
  "type-title font-normal md:type-body",
  "transition-[border-color,box-shadow] duration-[var(--dur-fast)] ease-standard",
  "placeholder:text-fg-placeholder",
  "hover:border-line-focus focus-visible:border-line-focus focus-visible:ring-focus-brand",
  "aria-invalid:border-line-danger aria-invalid:focus-visible:ring-focus-danger",
  "disabled:cursor-not-allowed disabled:border-line-disabled disabled:bg-field-disabled disabled:text-fg-disabled",
  // `:read-only` cũng khớp ô vô hiệu, nên chọn theo thuộc tính `readonly`.
  "[&[readonly]]:border-line-subtlest [&[readonly]]:bg-surface-subtle [&[readonly]]:hover:border-line-subtlest"
)

/** Cao 40 (L) trên mobile và cho biểu mẫu đăng nhập; 32 (M) từ 768 trở lên. */
export const FIELD_SIZE_CLASS = {
  md: "h-10 md:h-8",
  lg: "h-10",
} as const

function Input({
  className,
  type,
  size = "md",
  ...props
}: Omit<React.ComponentProps<"input">, "size"> & {
  size?: keyof typeof FIELD_SIZE_CLASS
}) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(FIELD_CONTROL_CLASS, FIELD_SIZE_CLASS[size], className)}
      {...props}
    />
  )
}

export { Input }
