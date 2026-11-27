"use client"

import * as React from "react"
import { Select as SelectPrimitive } from "@base-ui/react/select"
import { ChevronDown } from "lucide-react"

import { SelectContent, SelectItem } from "@/components/ui/select"
import { cn } from "@/lib/utils"

/** Khung chip lọc (DS 7.7), dùng chung cho `FilterChip` và chip sổ của `FilterChipSelect`. */
const CHIP_CLASS = cn(
  "relative inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-surface px-3 type-body font-medium whitespace-nowrap text-fg-control outline-none",
  "transition-colors duration-[var(--dur-fast)] ease-standard enabled:hover:bg-item-hover focus-visible:ring-focus-brand",
  "disabled:cursor-not-allowed disabled:border-line-disabled disabled:text-fg-disabled",
  // Vùng chạm 44 trên mobile
  "after:absolute after:top-1/2 after:left-1/2 after:size-full after:min-h-11 after:-translate-1/2 md:after:hidden"
)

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
        CHIP_CLASS,
        "aria-pressed:border-line-selected aria-pressed:bg-item-selected aria-pressed:text-fg-selected aria-pressed:enabled:hover:bg-item-selected-hover",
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
 * hiện là đang chọn), vd khi đang gửi đi. `invalid`: nhóm bắt buộc chưa chọn khi gửi form,
 * viền các chip `border-line-danger` như viền ô nhập lỗi (ui-design-rules mục 2).
 */
export function FilterChipGroup<T extends string | number | null>({
  options,
  value,
  onChange,
  label,
  disabled = false,
  invalid = false,
  className,
}: {
  options: ChipOption<T>[]
  value: T
  onChange: (value: T) => void
  label: string
  disabled?: boolean
  invalid?: boolean
  className?: string
}) {
  return (
    <div
      role="group"
      aria-label={label}
      data-invalid={invalid || undefined}
      className={cn(
        "flex gap-2 overflow-x-auto py-1.5 [scrollbar-width:none] md:flex-wrap md:overflow-visible md:py-0",
        invalid && "[&_[data-slot=filter-chip]]:border-line-danger",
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

/**
 * Lọc một giá trị khi có quá 6 lựa chọn (DS2-19, thay quy tắc "quá 6 chip thì dùng Select" của
 * DS 7.7): chip "Tất cả" + chip sổ (chữ `placeholder` + `ChevronDown` 16) mở panel DS 7.4.
 * Đã chọn một giá trị thì chip sổ hiện tên giá trị đó và tô như chip đang chọn; bấm "Tất cả"
 * để bỏ lọc. Panel dùng chung `SelectContent`, `SelectItem` của `ui/select` (mục đang chọn
 * có dấu `Check`; mũi tên, Enter, Esc theo DS 7.4).
 */
export function FilterChipSelect<T extends string | number>({
  options,
  value,
  onChange,
  label,
  allLabel,
  placeholder,
  disabled = false,
  className,
}: {
  options: { value: T; label: string }[]
  value: T | null
  onChange: (value: T | null) => void
  /** Tên nhóm cho trình đọc màn hình. */
  label: string
  /** Chữ của chip bỏ lọc ("Tất cả"). */
  allLabel: string
  /** Chữ của chip sổ khi chưa chọn (vd "Chọn loại cây"). */
  placeholder: string
  disabled?: boolean
  className?: string
}) {
  const selected = value !== null
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("flex flex-wrap gap-2", className)}
    >
      <FilterChip
        selected={!selected}
        disabled={disabled}
        onClick={() => onChange(null)}
      >
        {allLabel}
      </FilterChip>
      <SelectPrimitive.Root
        items={options}
        value={value}
        onValueChange={(next) => onChange(next as T | null)}
        disabled={disabled}
      >
        <SelectPrimitive.Trigger
          data-slot="filter-chip-select"
          className={cn(
            CHIP_CLASS,
            "pr-2 data-popup-open:border-line-focus",
            selected &&
              "border-line-selected bg-item-selected text-fg-selected enabled:hover:bg-item-selected-hover"
          )}
        >
          <SelectPrimitive.Value placeholder={placeholder} />
          <ChevronDown aria-hidden className="size-4 shrink-0" />
        </SelectPrimitive.Trigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={String(option.value)} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </SelectPrimitive.Root>
    </div>
  )
}
