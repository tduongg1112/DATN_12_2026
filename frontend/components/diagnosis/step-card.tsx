import * as React from "react"
import { Check } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * Khung một bước đánh số ở `/diagnose` (design_system/screens/diagnosis.md S1; Figma v3 U2, M2):
 * hàng đầu là ô số tròn 36 cách tiêu đề L2 12 (kèm tag và chữ phụ bên phải), mô tả thẳng hàng
 * tiêu đề, rồi thân bước **rộng hết card** ở mọi bề rộng (v3; bản 2.1 lùi thân thẳng hàng
 * tiêu đề từ 768). Chữ phụ bên phải (`aside`) chỉ hiện từ 768; dưới 768 nơi dùng tự đặt dưới thân.
 * - Bước chưa xong: ô số nền `surface-inverse`, chữ `text-fg-inverse` weight 600.
 * - Bước đã xong (`done`): ô số thành dấu tích trên nền `bg-highlight` (Figma U2).
 */
export function StepLayout({
  step,
  done = false,
  title,
  titleId,
  tag,
  aside,
  description,
  children,
}: {
  step: number
  done?: boolean
  title: React.ReactNode
  titleId?: string
  /** Tag cạnh tiêu đề (vd "Bắt buộc"). */
  tag?: React.ReactNode
  /** Chữ phụ ở góc phải header (vd "Đã chọn: Ngô"). */
  aside?: React.ReactNode
  description?: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <div className="grid min-w-0 grid-cols-[36px_minmax(0,1fr)] gap-x-3 gap-y-4">
      <div className="col-span-2 grid grid-cols-subgrid items-center gap-y-1">
        <span
          aria-hidden
          className={cn(
            "grid size-9 place-items-center rounded-full type-body font-semibold tabular-nums",
            done
              ? "bg-highlight text-fg-on-accent"
              : "bg-surface-inverse text-fg-inverse"
          )}
        >
          {done ? <Check className="size-5" /> : step}
        </span>
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
          <h2 id={titleId} className="m-0 type-section text-fg">
            {title}
          </h2>
          {tag}
          {aside && (
            <span className="ml-auto type-body text-fg-subtle max-md:hidden">
              {aside}
            </span>
          )}
        </div>
        {/* Mô tả thẳng hàng tiêu đề từ 768; dưới 768 rộng hết card (Figma M2). */}
        {description && (
          <p className="col-span-2 m-0 type-body text-fg-subtle md:col-span-1 md:col-start-2">
            {description}
          </p>
        )}
      </div>
      {children !== undefined && children !== null && children !== false && (
        <div className="col-span-2 grid min-w-0 gap-4">{children}</div>
      )}
    </div>
  )
}

/** Tag "Bắt buộc" cạnh tiêu đề bước (tone `danger`, bo 6 như tag trung tính, DS 7.6). */
export function RequiredTag({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex h-6 items-center rounded-sm bg-danger-subtlest px-2 type-footnote font-medium text-fg-danger">
      {children}
    </span>
  )
}
