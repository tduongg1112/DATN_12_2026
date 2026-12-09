"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

export interface SegmentOption<T> {
  value: T
  label: string
}

/**
 * Segmented (DS 7.7 bản v3): 2–4 lựa chọn loại trừ nhau. Rãnh viên thuốc `bg-neutral`, padding
 * 4; mục viên thuốc cao 32, chữ `text-fg-subtle font-semibold`; mục đang chọn nền trắng, chữ
 * `text-fg-strong`. `role="radiogroup"`, phím mũi tên chuyển lựa chọn.
 * `disabled`: khoá cả nhóm (vd dashboard đang tải lại khi đổi khoảng thời gian), lựa chọn
 * đang chọn vẫn hiện là đang chọn. Dùng `aria-disabled` và bỏ qua thao tác thay cho thuộc
 * tính `disabled`, để nút đang focus không mất focus bàn phím. Thêm ở `dashboard` (30/11).
 * Dưới 768: mục cao 44 (vùng chạm).
 */
export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  label,
  disabled = false,
  className,
}: {
  options: SegmentOption<T>[]
  value: T
  onChange: (value: T) => void
  /** Tên nhóm cho trình đọc màn hình. */
  label: string
  disabled?: boolean
  className?: string
}) {
  const refs = React.useRef<(HTMLButtonElement | null)[]>([])
  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value)
  )

  function move(delta: number) {
    if (disabled) return
    const next = (index + delta + options.length) % options.length
    onChange(options[next].value)
    refs.current[next]?.focus()
  }

  return (
    <div
      role="radiogroup"
      aria-label={label}
      aria-disabled={disabled || undefined}
      className={cn(
        "inline-flex w-fit max-w-full [scrollbar-width:none] items-center gap-0.5 justify-self-start overflow-x-auto rounded-full bg-neutral p-1",
        className
      )}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowDown") {
          e.preventDefault()
          move(1)
        } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
          e.preventDefault()
          move(-1)
        }
      }}
    >
      {options.map((option, i) => {
        const checked = option.value === value
        return (
          <button
            key={String(option.value)}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            aria-disabled={disabled || undefined}
            onClick={() => {
              if (!disabled) onChange(option.value)
            }}
            className={cn(
              "inline-flex h-8 shrink-0 cursor-pointer items-center rounded-full px-3.5 type-body font-semibold whitespace-nowrap text-fg-subtle outline-none max-md:h-(--size-m-control-sm) max-md:px-4",
              "transition-[background-color,color,box-shadow] duration-[var(--dur-fast)] ease-standard hover:text-fg focus-visible:ring-focus-neutral",
              "aria-checked:bg-surface aria-checked:text-fg-strong",
              disabled &&
                "cursor-not-allowed hover:text-fg-subtle aria-checked:hover:text-fg"
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
