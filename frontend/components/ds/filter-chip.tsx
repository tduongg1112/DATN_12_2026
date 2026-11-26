"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * Chip lọc (DS 7.7): cao 32, padding 0 12, bo full, viền `border-line`, nền trắng, chữ
 * `text-fg-control font-medium`, có thể kèm số đếm. Đang chọn: nền `bg-item-selected`,
 * viền `border-line-selected`, chữ `text-fg-selected`. Có `aria-pressed`.
 * Quá 6 chip thì dùng Select.
 */
export function FilterChip({
  selected,
  count,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"button">, "type"> & {
  selected: boolean
  count?: number
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      data-slot="filter-chip"
      className={cn(
        "relative inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-surface px-3 type-body font-medium whitespace-nowrap text-fg-control outline-none",
        "transition-colors duration-[var(--dur-fast)] ease-standard enabled:hover:bg-item-hover focus-visible:ring-focus-brand",
        "aria-pressed:border-line-selected aria-pressed:bg-item-selected aria-pressed:text-fg-selected aria-pressed:enabled:hover:bg-item-selected-hover",
        "disabled:cursor-not-allowed disabled:border-line-disabled disabled:text-fg-disabled",
        // Vùng chạm 44 trên mobile
        "after:absolute after:top-1/2 after:left-1/2 after:size-full after:min-h-11 after:-translate-1/2 md:after:hidden",
        className
      )}
      {...props}
    >
      {children}
      {count !== undefined && (
        <span className="type-footnote text-fg-subtlest tabular-nums">{count}</span>
      )}
    </button>
  )
}

export interface ChipOption<T> {
  value: T
  label: string
  count?: number
}

/**
 * Hàng chip chọn một giá trị (vd loại cây). Mobile cuộn ngang, không xuống dòng.
 * `label` là tên nhóm cho trình đọc màn hình. `disabled`: khoá cả hàng (chip đang chọn vẫn
 * hiện là đang chọn), vd khi đang gửi đi.
 */
export function FilterChipGroup<T extends string | number | null>({
  options,
  value,
  onChange,
  label,
  disabled = false,
  className,
}: {
  options: ChipOption<T>[]
  value: T
  onChange: (value: T) => void
  label: string
  disabled?: boolean
  className?: string
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "flex gap-2 overflow-x-auto py-1.5 [scrollbar-width:none] md:flex-wrap md:overflow-visible md:py-0",
        className
      )}
    >
      {options.map((option) => (
        <FilterChip
          key={String(option.value)}
          selected={option.value === value}
          count={option.count}
          disabled={disabled}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </FilterChip>
      ))}
    </div>
  )
}
