import * as React from "react"
import { cn } from "cn"

/**
 * Nhãn trường (DS 7.2 bản v3): `type-footnote font-semibold text-fg-control`. Trường bắt buộc có dấu
 * `*` màu `text-fg-danger` sau nhãn (dấu chỉ để nhìn, nơi dùng đặt `required` trên ô).
 */
function Label({
  className,
  required = false,
  children,
  ...props
}: React.ComponentProps<"label"> & { required?: boolean }) {
  return (
    <label
      data-slot="label"
      className={cn(
        "inline-flex items-center gap-1 type-footnote font-semibold text-fg-control select-none",
        className
      )}
      {...props}
    >
      {children}
      {required && (
        <span aria-hidden className="text-fg-danger">
          *
        </span>
      )}
    </label>
  )
}

export { Label }
