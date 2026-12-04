"use client"

import * as React from "react"
import { Select as SelectPrimitive } from "@base-ui/react/select"
import { Check, ChevronDown } from "lucide-react"

import { SelectContent, SelectItem } from "@/components/ui/select"
import { cn } from "@/lib/utils"

/**
 * Cỡ chip (DS 7.7 bản 2.1): `filter` 32 cho hàng công cụ; `choice` 40 cho chọn bắt buộc trong form.
 * Dưới 768 cả hai cao 46, padding 20 (bộ mobile `05` mục Chip, DS2-33).
 */
export type ChipSize = "filter" | "choice"

const CHIP_SIZE_CLASS: Record<ChipSize, string> = {
  filter: "h-8 px-3 max-md:h-(--size-m-chip) max-md:px-5",
  choice: "h-10 px-4 max-md:h-(--size-m-chip) max-md:px-5",
}

/** Khung chip (DS 7.7), dùng chung cho `FilterChip` và chip sổ của `FilterChipSelect`. */
const CHIP_CLASS = cn(
  "relative inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-surface type-body font-medium whitespace-nowrap text-fg-control outline-none",
  "transition-colors duration-[var(--dur-fast)] ease-standard focus-visible:ring-focus-brand enabled:hover:border-line-strong enabled:hover:bg-item-hover",
  "disabled:cursor-not-allowed disabled:border-line-disabled disabled:text-fg-disabled",
  // Vùng chạm 44 trên mobile
  "after:absolute after:top-1/2 after:left-1/2 after:size-full after:min-h-11 after:-translate-1/2 md:after:hidden"
)

/**
 * Trạng thái đang chọn (DS 7.7 bản 2.1, DS2-25): nền `bg-chip-selected` (olive-400, màu logo),
 * viền `border-line-chip-selected` (olive-600), chữ `text-fg-strong` weight 600; hover
 * `bg-chip-selected-hover`. Vô hiệu vẫn hiện là đang chọn (chỉ chữ nhạt đi). Dưới 768 theo bộ
 * mobile: nền `surface-inverse`, chữ `text-fg-inverse`.
 */
const CHIP_SELECTED_CLASS = cn(
  "border-line-chip-selected bg-chip-selected font-bold text-fg-strong enabled:hover:border-line-chip-selected enabled:hover:bg-chip-selected-hover disabled:border-line-chip-selected",
  // Bộ mobile (DS2-33): chip đang chọn nền đen than, chữ trắng; vẫn giữ dấu tích.
  "max-md:border-surface-inverse max-md:bg-surface-inverse max-md:text-fg-inverse max-md:enabled:hover:border-surface-inverse-hover max-md:enabled:hover:bg-surface-inverse-hover max-md:disabled:border-surface-inverse"
)

/**
 * Chip (DS 7.7 bản 2.1): bo full, viền `border-line`, nền trắng, chữ `text-fg-control
 * font-medium`, có thể kèm số đếm; hover nền `bg-item-hover`, viền `border-line-strong`. Đang
 * chọn tô màu logo và có icon `Check` 16 đứng đầu. Có `aria-pressed`. Cỡ `filter` (32) hoặc
 * `choice` (40). Quá 6 chip thì dùng `FilterChipSelect` (DS2-19).
 */
export function FilterChip({
  selected,
  count,
  size = "filter",
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"button">, "type"> & {
  selected: boolean
  count?: number
  size?: ChipSize
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      data-slot="filter-chip"
      className={cn(
        CHIP_CLASS,
        CHIP_SIZE_CLASS[size],
        selected && CHIP_SELECTED_CLASS,
        className
      )}
      {...props}
    >
      {selected && <Check aria-hidden className="-ml-0.5 size-4 shrink-0" />}
      {children}
      {count !== undefined && (
        <span
          className={cn(
            "type-footnote text-fg-subtlest tabular-nums",
            selected && "max-md:text-fg-inverse-subtle"
          )}
        >
          {count}
        </span>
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
 * `size="choice"` (40) cho ô chọn bắt buộc trong form (loại cây ở chẩn đoán, form cây, form
 * bệnh; DS 7.7 bản 2.1).
 */
export function FilterChipGroup<T extends string | number | null>({
  options,
  value,
  onChange,
  label,
  disabled = false,
  invalid = false,
  size = "filter",
  className,
}: {
  options: ChipOption<T>[]
  value: T
  onChange: (value: T) => void
  label: string
  disabled?: boolean
  invalid?: boolean
  size?: ChipSize
  className?: string
}) {
  return (
    <div
      role="group"
      aria-label={label}
      data-invalid={invalid || undefined}
      className={cn(
        "flex [scrollbar-width:none] gap-2 overflow-x-auto py-1.5 md:flex-wrap md:overflow-visible md:py-0",
        invalid && "[&_[data-slot=filter-chip]]:border-line-danger",
        className
      )}
    >
      {options.map((option) => (
        <FilterChip
          key={String(option.value)}
          selected={option.value === value}
          count={option.count}
          size={size}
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
            CHIP_SIZE_CLASS.filter,
            "pr-2 data-popup-open:border-line-focus",
            selected && CHIP_SELECTED_CLASS
          )}
        >
          {selected && (
            <Check aria-hidden className="-ml-0.5 size-4 shrink-0" />
          )}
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
