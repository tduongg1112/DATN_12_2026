"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

export interface Bar {
  key: number | string
  label: string
  value: number
}

/**
 * Biểu đồ cột ngang (DS 7.19, TD-34; design_system/screens/dashboard.md; theo Figma D1,
 * MA1). Mỗi hàng là một nút (`aria-pressed`): tên loại cây rộng 80, thanh bo tròn cao 14, số
 * lượt căn phải (`type-num`). Thanh `bg-neutral`; hàng đang chọn thanh `bg-highlight`
 * (Sprout), tên và số đậm. Hàng cao 32 từ 768, 44 dưới 768 (vùng chạm). Hàng lấn ra 8 mỗi
 * bên để nền hover rộng hơn chữ mà chữ vẫn thẳng mép nội dung card.
 *
 * Bản 2.1 vẽ cột dọc từ 768 và cột ngang dưới 768; từ v3 vẽ cột ngang ở mọi bề rộng như D1: tên
 * loại cây luôn đọc đủ, không phụ thuộc số cột (ui-design-rules, review `dashboard` 30/11).
 * Bảng `sr-only` cho số liệu.
 */
export function BarChart({
  bars,
  selected,
  onSelect,
  label,
  formatValue,
  formatNumber,
  columns,
  className,
}: {
  bars: Bar[]
  selected: Bar["key"] | null
  onSelect: (key: Bar["key"]) => void
  /** Tên biểu đồ cho trình đọc màn hình. */
  label: string
  /** Giá trị kèm đơn vị, vd "3 lượt". */
  formatValue: (value: number) => string
  /** Số ở cuối hàng, vd "1.234". */
  formatNumber: (value: number) => string
  /** Tiêu đề hai cột của bảng ẩn. */
  columns: [string, string]
  className?: string
}) {
  const max = Math.max(1, ...bars.map((b) => b.value))

  return (
    <div className={cn("min-w-0", className)}>
      <ul className="-mx-2 grid list-none p-0">
        {bars.map((b) => {
          const isSelected = b.key === selected
          return (
            <li key={b.key}>
              <button
                type="button"
                aria-pressed={isSelected}
                aria-label={`${b.label}: ${formatValue(b.value)}`}
                onClick={() => onSelect(b.key)}
                className="flex h-11 w-full cursor-pointer items-center gap-3 rounded-sm px-2 text-left transition-colors duration-[var(--dur-fast)] ease-standard outline-none hover:bg-item-hover focus-visible:ring-focus-brand md:h-8"
              >
                <span
                  className={cn(
                    "w-20 shrink-0 truncate type-footnote",
                    isSelected ? "font-medium text-fg" : "text-fg-subtle"
                  )}
                >
                  {b.label}
                </span>
                <span
                  aria-hidden
                  className="h-3.5 min-w-0 flex-1 overflow-hidden rounded-full bg-item-hover"
                >
                  <span
                    className={cn(
                      "block h-full rounded-full",
                      isSelected
                        ? "bg-highlight ring-1 ring-inset ring-line-subtle"
                        : "bg-brand-bold"
                    )}
                    style={{ width: `${(b.value / max) * 100}%` }}
                  />
                </span>
                <span
                  className={cn(
                    "min-w-8 shrink-0 text-right type-num type-footnote",
                    isSelected ? "font-medium text-fg" : "text-fg-subtle"
                  )}
                >
                  {formatNumber(b.value)}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      {/* Bảng dữ liệu cho trình đọc màn hình. Bọc `sr-only` ở thẻ ngoài, không đặt lên `<table>`:
          `<caption>` nằm ngoài hộp của bảng nên không bị ẩn và đè lên biểu đồ (DS 7.19 bản 2.1). */}
      <div className="sr-only">
        <table>
          <caption>{label}</caption>
          <thead>
            <tr>
              <th scope="col">{columns[0]}</th>
              <th scope="col">{columns[1]}</th>
            </tr>
          </thead>
          <tbody>
            {bars.map((b) => (
              <tr key={b.key}>
                <th scope="row">{b.label}</th>
                <td>{formatValue(b.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
