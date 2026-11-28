"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

export interface SegmentOption<T> {
  value: T
  label: string
}

/**
 * Segmented (DS 7.7): 2–4 lựa chọn loại trừ nhau. Rãnh `bg-neutral`, bo 8, padding 2;
 * mục cao 28, bo 6, chữ `text-fg-subtle font-medium`; mục đang chọn nền trắng, chữ
 * `text-fg`, `shadow-btn`. `role="radiogroup"`, phím mũi tên chuyển lựa chọn.
 */
export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: SegmentOption<T>[]
  value: T
  onChange: (value: T) => void
  /** Tên nhóm cho trình đọc màn hình. */
  label: string
  className?: string
}) {
  const refs = React.useRef<(HTMLButtonElement | null)[]>([])
  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value)
  )

  function move(delta: number) {
    const next = (index + delta + options.length) % options.length
    onChange(options[next].value)
    refs.current[next]?.focus()
  }

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        "inline-flex w-fit max-w-full items-center justify-self-start gap-0.5 overflow-x-auto rounded-md bg-neutral p-0.5 [scrollbar-width:none]",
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
            onClick={() => onChange(option.value)}
            className={cn(
              "inline-flex h-7 shrink-0 cursor-pointer items-center rounded-sm px-3 type-body font-medium whitespace-nowrap text-fg-subtle outline-none",
              "transition-[background-color,color,box-shadow] duration-[var(--dur-fast)] ease-standard hover:text-fg focus-visible:ring-focus-neutral",
              "aria-checked:bg-surface aria-checked:text-fg aria-checked:shadow-btn"
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
