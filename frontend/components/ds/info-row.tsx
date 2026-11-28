import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * Info row (DS 7.9): cặp nhãn – giá trị trong màn chi tiết. Cao tối thiểu 32. Nhãn
 * `type-body text-fg-subtlest` rộng 160 (mobile: nhãn nằm trên giá trị), giá trị
 * `type-body text-fg`. Nhiều dòng liền nhau, không kẻ viền giữa các dòng.
 */
export function InfoList({
  className,
  ...props
}: React.ComponentProps<"dl">) {
  return <dl className={cn("m-0 grid", className)} {...props} />
}

export function InfoRow({
  label,
  children,
  stacked = false,
  className,
}: {
  label: React.ReactNode
  children: React.ReactNode
  /**
   * Luôn đặt nhãn trên giá trị, ở mọi bề rộng. Dùng trong cột hẹp (cột phải 4/12 của màn
   * chi tiết), nơi nhãn rộng 160 làm giá trị bị chật. Thêm ở U2 `disease_library`.
   */
  stacked?: boolean
  className?: string
}) {
  return (
    <div
      className={cn(
        "grid min-h-8 gap-0.5 py-1",
        !stacked && "md:grid-cols-[160px_minmax(0,1fr)] md:items-baseline md:gap-4",
        className
      )}
    >
      <dt className="type-body text-fg-subtlest">{label}</dt>
      <dd className="m-0 min-w-0 type-body break-words text-fg">{children}</dd>
    </div>
  )
}
