import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "cn"

/**
 * Lớp dùng chung cho ô nhập (DS 7.2): bo 8, nền `bg-field`, viền `border-line`, padding
 * ngang 12. Hover và focus viền `border-line-focus` (focus thêm `ring-focus-brand`); lỗi
 * (`aria-invalid`) viền `border-line-danger`; vô hiệu nền `bg-field-disabled`; chỉ đọc nền
 * `surface-subtle`. Mobile (< 768) chữ 16px để iOS không tự phóng to (DS 3.3).
 * Dưới 768 theo bộ mobile (DS2-33; `design_system/mobile/05` mục Biểu mẫu): viên thuốc cao 52,
 * nền `surface-sunken`, viền trong suốt; focus nền trắng, viền `border-line-focus`; lỗi vẫn viền
 * đỏ. Padding ngang giữ 12 vì icon trong ô (tìm kiếm, ngày, giờ, mật khẩu) căn theo padding này.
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
  "[&[readonly]]:border-line-subtlest [&[readonly]]:bg-surface-subtle [&[readonly]]:hover:border-line-subtlest",
  // Bộ mobile: khai báo lại hover, focus, lỗi sau `max-md:border-transparent` để không bị đè.
  "max-md:rounded-full max-md:border-transparent max-md:bg-surface-sunken max-md:transition-[border-color,box-shadow,background-color]",
  "max-md:hover:border-line-focus max-md:focus-visible:border-line-focus max-md:focus-visible:bg-field",
  "max-md:aria-invalid:border-line-danger max-md:data-popup-open:border-line-focus max-md:data-popup-open:bg-field"
)

/** Cao 40 (L) cho biểu mẫu đăng nhập và 32 (M) từ 768 trở lên; dưới 768 cao 52 (bộ mobile). */
export const FIELD_SIZE_CLASS = {
  md: "h-(--size-m-control) md:h-8",
  lg: "h-10 max-md:h-(--size-m-control)",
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
