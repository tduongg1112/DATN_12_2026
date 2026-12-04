import * as React from "react"
import { cn } from "cn"

import { FIELD_CONTROL_CLASS } from "./input"

/**
 * Textarea (DS 7.2): như ô nhập, padding 8 12, tối thiểu 3 dòng. Có giới hạn thì đặt
 * bộ đếm `type-footnote` ở góc phải dưới (nơi dùng hiển thị, xem `FieldCounter`).
 * Dưới 768 (bộ mobile, DS2-33): ô nhiều dòng bo 24, padding 12 16.
 */
function Textarea({
  className,
  rows = 3,
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      rows={rows}
      className={cn(
        FIELD_CONTROL_CLASS,
        "resize-y py-2 max-md:rounded-(--radius-m-inner) max-md:px-4 max-md:py-3",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
