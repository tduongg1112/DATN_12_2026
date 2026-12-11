import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * Info row (DS 7.9 bản 2.1, v3): cặp nhãn – giá trị trong màn chi tiết. Cao tối thiểu 44, các dòng
 * chia nhau bằng đường `border-line-subtlest`. Nhãn `type-body text-fg-subtlest` rộng 150; dưới
 * 768 nhãn trái, giá trị phải; `stacked`: nhãn nằm trên giá trị. Giá trị `type-body font-medium`.
 * `metric`: số liệu dạng info row (vd "Chất lượng mô hình" ở dashboard): nhãn trái co giãn,
 * số phải `font-medium tabular-nums`, ở mọi bề rộng.
 */
export function InfoList({ className, ...props }: React.ComponentProps<"dl">) {
  return (
    <dl
      className={cn("m-0 grid divide-y divide-line-subtlest", className)}
      {...props}
    />
  )
}

export function InfoRow({
  label,
  children,
  stacked = false,
  metric = false,
  spread = false,
  className,
}: {
  label: React.ReactNode
  children: React.ReactNode
  /**
   * Luôn đặt nhãn trên giá trị, ở mọi bề rộng. Dùng trong cột hẹp (cột phải 4/12 của màn
   * chi tiết), nơi nhãn rộng 160 làm giá trị bị chật. Thêm ở U2 `disease_library`.
   */
  stacked?: boolean
  /** Số liệu: nhãn trái, số phải `font-medium` (DS 7.9 bản 2.1). Thêm ở R2e `dashboard`. */
  metric?: boolean
  /**
   * Nhãn trái, giá trị phải ở mọi bề rộng (kiểu dưới 768 của bản thường). Dùng trong cột hẹp
   * của hộp thoại, vd "Ảnh đã gửi chẩn đoán" (Figma D8b). Thêm ở V2 `dashboard`.
   */
  spread?: boolean
  className?: string
}) {
  if (metric) {
    return (
      <div
        className={cn(
          "flex min-h-11 items-center justify-between gap-4 py-2.5",
          className
        )}
      >
        {/* Nhãn dài thì xuống dòng; giá trị (vd tag phiên bản mô hình) tối đa 60% hàng. */}
        <dt className="min-w-0 flex-1 type-body text-fg-subtlest">{label}</dt>
        <dd className="m-0 flex max-w-[60%] min-w-0 justify-end text-right type-body font-medium text-fg tabular-nums">
          {children}
        </dd>
      </div>
    )
  }
  if (stacked) {
    return (
      <div
        className={cn("grid min-h-11 content-center gap-0.5 py-2.5", className)}
      >
        <dt className="type-body text-fg-subtlest">{label}</dt>
        <dd className="m-0 min-w-0 type-body font-medium [overflow-wrap:anywhere] text-fg">
          {children}
        </dd>
      </div>
    )
  }
  // Dưới 768 (Figma M6, M8): nhãn trái, giá trị phải (tối đa 60% hàng, căn phải); từ 768 nhãn
  // rộng 150 rồi tới giá trị. `spread`: giữ kiểu nhãn trái, giá trị phải ở mọi bề rộng.
  return (
    <div
      className={cn(
        "flex min-h-11 items-center justify-between gap-4 py-2.5",
        !spread &&
          "md:grid md:grid-cols-[150px_minmax(0,1fr)] md:items-baseline",
        className
      )}
    >
      <dt className="min-w-0 type-body text-fg-subtlest">{label}</dt>
      <dd
        className={cn(
          "m-0 flex max-w-[60%] min-w-0 justify-end text-right type-body font-medium [overflow-wrap:anywhere] text-fg",
          !spread && "md:max-w-none md:justify-start md:text-left"
        )}
      >
        {children}
      </dd>
    </div>
  )
}
