import * as React from "react"
import { cn } from "cn"

/**
 * Skeleton (DS 7.15): `bg-skeleton`, bo theo hình nội dung, nhấp nháy độ mờ 1.4s; giảm
 * chuyển động thì đứng yên. Ưu tiên hơn spinner cho danh sách và card đang tải.
 */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden
      className={cn(
        "animate-skeleton rounded-md bg-skeleton motion-reduce:animate-none",
        className
      )}
      {...props}
    />
  )
}

export { Skeleton }
