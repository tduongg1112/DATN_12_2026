import * as React from "react"
import { Check } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * Khung một bước đánh số ở `/diagnose` (design_system/screens/diagnosis.md S1 bản 2.1, hình
 * `03-chan-doan.png`): lưới hai cột, cột trái là ô số tròn 36, cột phải là tiêu đề L2 (kèm tag
 * và chữ phụ bên phải), mô tả, rồi thân bước. Thân thẳng hàng với tiêu đề từ 768; dưới 768 thân
 * rộng hết để hàng chip và ảnh có chỗ.
 * - Bước chưa xong: ô số nền `surface-inverse`, chữ `text-fg-inverse` weight 600.
 * - Bước đã xong (`done`): ô số thành dấu tích trên nền `bg-chip-selected`.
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
    <div className="grid min-w-0 grid-cols-[36px_minmax(0,1fr)] gap-x-4 gap-y-4">
      <span
        aria-hidden
        className={cn(
          "grid size-9 place-items-center rounded-full type-body font-bold tabular-nums",
          done
            ? "bg-chip-selected text-fg-strong"
            : "bg-surface-inverse text-fg-inverse"
        )}
      >
        {done ? <Check className="size-5" /> : step}
      </span>
      <div className="grid min-w-0 content-center gap-1">
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
          <h2 id={titleId} className="m-0 type-section text-fg">
            {title}
          </h2>
          {tag}
          {aside && (
            <span className="ml-auto type-body text-fg-subtle">{aside}</span>
          )}
        </div>
        {description && (
          <p className="m-0 type-body text-fg-subtle">{description}</p>
        )}
      </div>
      {children !== undefined && children !== null && children !== false && (
        <div className="col-span-2 grid min-w-0 gap-4 md:col-span-1 md:col-start-2">
          {children}
        </div>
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
