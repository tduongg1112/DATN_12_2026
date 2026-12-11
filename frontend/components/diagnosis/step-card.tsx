import * as React from "react"
import { Check } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * Khung một bước đánh số ở `/diagnose` (bản v4, Figma U2, U2b, M2): hàng đầu là ô số tròn 32
 * cách tiêu đề `type-section` 12, kèm tag và chữ phụ bên phải (`aside`, chỉ hiện từ 768; dưới 768
 * nơi dùng tự đặt dưới thân). Mô tả và thân bước rộng hết card ở mọi bề rộng; các phần cách nhau 20.
 * - Bước chưa xong: ô số nền Moss (`surface-inverse`), số trắng.
 * - Bước đã xong (`done`): ô số thành dấu tích Moss trên nền Sprout (`bg-highlight`).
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
  /** Chữ phụ ở góc phải header (vd "Đã chọn: Ngô", "JPG, PNG, tối đa 10 MB"). */
  aside?: React.ReactNode
  description?: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <div className="grid min-w-0 grid-cols-1 gap-5">
      <div className="flex min-w-0 items-center gap-3">
        <span
          aria-hidden
          className={cn(
            "grid size-8 shrink-0 place-items-center rounded-full type-body-sm font-medium type-num",
            done
              ? "bg-highlight text-fg-on-accent"
              : "bg-surface-inverse text-fg-inverse"
          )}
        >
          {done ? <Check className="size-4" /> : step}
        </span>
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1">
          <h2 id={titleId} className="m-0 type-section text-fg">
            {title}
          </h2>
          {tag}
          {aside && (
            <span className="ml-auto type-body-sm text-fg-subtle max-md:hidden">
              {aside}
            </span>
          )}
        </div>
      </div>
      {description && (
        <p className="m-0 -mt-1 type-body text-fg-subtle">{description}</p>
      )}
      {children !== undefined && children !== null && children !== false && (
        <div className="grid min-w-0 grid-cols-1 gap-4">{children}</div>
      )}
    </div>
  )
}

/** Tag "Bắt buộc" cạnh tiêu đề bước (v4, Figma U2): viên clay nhạt, chữ Clay viết hoa `type-label`. */
export function RequiredTag({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex h-6 items-center rounded-full bg-danger-subtle px-2.5 type-label text-fg-danger">
      {children}
    </span>
  )
}
