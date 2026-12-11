import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "cn"

/**
 * Lớp dùng chung cho ô nhập (DS 7.2 bản v4): **viên thuốc**, nền trắng mờ `bg-field`, viền
 * `border-line-subtle`, padding ngang 18. Hover viền `border-line-strong`; focus nền trắng, viền
 * `border-line-focus` + `ring-focus-brand`; lỗi (`aria-invalid`) viền `border-line-danger`; vô
 * hiệu nền `bg-field-disabled`; chỉ đọc nền `surface-subtle`. Dưới 768 chữ 16px để iOS không tự
 * phóng to (DS 3.3). Ô nằm thẳng trên nền trang (vùng có `data-on="canvas"`) dùng nền trắng.
 * Icon trong ô (tìm kiếm, ngày, giờ, mật khẩu) căn theo padding 16 này.
 */
export const FIELD_CONTROL_CLASS = cn(
  "w-full min-w-0 rounded-full border border-line-subtle bg-field px-4.5 text-fg outline-none",
  "type-title font-normal md:type-body",
  "transition-[border-color,box-shadow,background-color] duration-[var(--dur-fast)] ease-standard",
  "placeholder:text-fg-placeholder",
  "hover:border-line-strong focus-visible:border-line-focus focus-visible:bg-white focus-visible:ring-focus-brand data-popup-open:border-line-focus data-popup-open:bg-white",
  "aria-invalid:border-line-danger aria-invalid:focus-visible:ring-focus-danger",
  "disabled:cursor-not-allowed disabled:border-line-disabled disabled:bg-field-disabled disabled:text-fg-disabled",
  // Chỉ đọc (Figma U10 ô Email): nền chìm, không viền, chữ nhạt hơn ô sửa được. `:read-only`
  // cũng khớp ô vô hiệu, nên chọn theo thuộc tính `readonly`.
  "[&[readonly]]:border-transparent [&[readonly]]:bg-field-disabled [&[readonly]]:text-fg-subtle [&[readonly]]:hover:border-transparent"
)

/** v4: ô nhập cao 48 ở mọi bề rộng (`lg` giữ lại cho nơi gọi cũ). */
export const FIELD_SIZE_CLASS = {
  md: "h-(--size-m-field)",
  lg: "h-12",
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
