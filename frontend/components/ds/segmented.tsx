"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

export interface SegmentOption<T> {
  value: T
  label: string
}

/**
 * Segmented (DS 7.7, v4): 2–4 lựa chọn loại trừ nhau. Rãnh viên thuốc Moss 6% (`bg-item-hover`),
 * padding 4; mục viên thuốc cao 36, chữ `text-fg-subtle`; mục đang chọn là viên Moss, chữ trắng
 * `font-medium`. `role="radiogroup"`, phím mũi tên chuyển lựa chọn.
 * `variant="glass"`: rãnh kính trắng mờ cho Segmented nằm thẳng trên nền trang (bộ chọn khoảng
 * thời gian ở hàng tiêu đề dashboard, Figma D1); từ 768 mục cao 32.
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
  variant = "track",
  className,
}: {
  options: SegmentOption<T>[]
  value: T
  onChange: (value: T) => void
  /** Tên nhóm cho trình đọc màn hình. */
  label: string
  disabled?: boolean
  variant?: "track" | "glass"
  className?: string
}) {
  const refs = React.useRef<(HTMLButtonElement | null)[]>([])
  const scrollerRef = React.useRef<HTMLDivElement>(null)
  const [fade, setFade] = React.useState<{ left: boolean; right: boolean }>({
    left: false,
    right: false,
  })
  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value)
  )

  const syncFade = React.useCallback(() => {
    const el = scrollerRef.current
    if (!el) return
    const maxScroll = el.scrollWidth - el.clientWidth
    const left = el.scrollLeft > 4
    const right = maxScroll - el.scrollLeft > 4
    setFade((prev) =>
      prev.left === left && prev.right === right ? prev : { left, right }
    )
  }, [])

  React.useEffect(() => {
    syncFade()
    const el = scrollerRef.current
    if (!el || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(syncFade)
    observer.observe(el)
    return () => observer.disconnect()
  }, [syncFade, options])

  function move(delta: number) {
    if (disabled) return
    const next = (index + delta + options.length) % options.length
    onChange(options[next].value)
    refs.current[next]?.focus()
  }

  const maskImage =
    fade.left && fade.right
      ? "linear-gradient(to right, transparent, black 20px, black calc(100% - 20px), transparent)"
      : fade.left
        ? "linear-gradient(to right, transparent, black 20px, black)"
        : fade.right
          ? "linear-gradient(to right, black, black calc(100% - 20px), transparent)"
          : undefined

  return (
    <div
      ref={scrollerRef}
      role="radiogroup"
      aria-label={label}
      aria-disabled={disabled || undefined}
      onScroll={syncFade}
      style={
        maskImage
          ? { WebkitMaskImage: maskImage, maskImage }
          : undefined
      }
      className={cn(
        "inline-flex w-fit max-w-full [scrollbar-width:none] items-center gap-1 justify-self-start overflow-x-auto rounded-full p-1",
        variant === "glass"
          ? "glass bg-white/64 md:[&>button]:h-8"
          : "bg-item-hover",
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
              "inline-flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-full px-4 type-body-sm whitespace-nowrap text-fg-subtle outline-none max-md:h-(--size-m-control-sm) max-md:px-3",
              "transition-[background-color,color,box-shadow] duration-[var(--dur-fast)] ease-standard hover:text-fg focus-visible:ring-focus-brand",
              "aria-checked:bg-surface-inverse aria-checked:font-medium aria-checked:text-fg-inverse",
              disabled && "cursor-not-allowed opacity-60 hover:text-fg-subtle"
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
