"use client"

import { FilterChipGroup, type ChipOption } from "./filter-chip"

export type { ChipOption }

/**
 * **Wrapper tạm** (docs/ui_v2_migration.md mục 5): hàng chip chọn một, vẽ bằng
 * `FilterChipGroup` (DS 7.7). Code mới import `@/components/ds/filter-chip`; nhóm 2–4 lựa
 * chọn loại trừ nhau dùng `Segmented`. Xoá ở U3.
 */
export function FilterChips<T extends string | number | null>(props: {
  options: ChipOption<T>[]
  value: T
  onChange: (value: T) => void
  label: string
  className?: string
}) {
  return <FilterChipGroup {...props} />
}
