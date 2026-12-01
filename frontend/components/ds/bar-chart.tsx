"use client"

import * as React from "react"

import { useElementSize } from "@/hooks/use-element-size"
import { cn } from "@/lib/utils"

export interface Bar {
  key: number | string
  label: string
  value: number
}

const MARGIN = { top: 28, bottom: 28 }
const GRID_LINES = 4
const RADIUS = 4
const MAX_BAR_WIDTH = 40

/** Cột bo 4 ở hai góc trên. */
function barPath(x: number, y: number, w: number, h: number): string {
  const r = Math.min(RADIUS, h, w / 2)
  return `M${x},${y + h} L${x},${y + r} Q${x},${y} ${x + r},${y} L${x + w - r},${y} Q${x + w},${y} ${x + w},${y + r} L${x + w},${y + h} Z`
}

/**
 * Biểu đồ cột (DS 7.19, TD-34; design_system/screens/dashboard.md): SVG tự vẽ, lưới ngang nét
 * đứt; cột bo trên 4 màu gray-200 (`bg-neutral`), cột đang chọn sọc `--stripe-brand` (dựng lại
 * bằng `pattern` SVG từ hai token Semantic cùng màu: `highlight` = olive-400,
 * `brand-subtle-pressed` = olive-300). Giá trị cột đang chọn ghi trên cột; nhãn dưới cột.
 * Mỗi cột là một nút (`aria-pressed`), dùng được bằng bàn phím. Bảng `sr-only` cho số liệu.
 *
 * Dưới 768 vẽ thành cột ngang, mỗi hàng là một nút cao 44: cột dọc chia đều bề rộng sẽ hẹp
 * dưới 44 ở 360 và cắt tên loại cây (ui-design-rules, review `dashboard` 30/11). Hàng ngang
 * ghi đủ nhãn và số lượt của mọi hàng; thanh bo phải 4, thanh đang chọn sọc `bg-stripe-brand`.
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
  /** Số ghi trên cột đang chọn, vd "1.234". */
  formatNumber: (value: number) => string
  /** Tiêu đề hai cột của bảng ẩn. */
  columns: [string, string]
  /** Chiều cao của biểu đồ cột dọc (từ 768) do nơi dùng đặt (vd `h-60`). */
  className?: string
}) {
  const [ref, { width, height }] = useElementSize<HTMLDivElement>()
  const patternId = `stripe-${React.useId().replace(/:/g, "")}`
  const n = bars.length
  const slot = n > 0 ? width / n : 0
  const barW = Math.min(MAX_BAR_WIDTH, slot * 0.56)
  const plotH = Math.max(0, height - MARGIN.top - MARGIN.bottom)
  const max = Math.max(1, ...bars.map((b) => b.value))
  const baseY = MARGIN.top + plotH

  return (
    <div className="min-w-0">
      <div className={cn("relative hidden md:block", className)}>
        <div ref={ref} className="absolute inset-0">
          {width > 0 && height > 0 && (
            <svg width={width} height={height} aria-hidden className="block">
              <defs>
                <pattern
                  id={patternId}
                  width={12}
                  height={12}
                  patternUnits="userSpaceOnUse"
                  patternTransform="rotate(45)"
                >
                  <rect
                    width={12}
                    height={12}
                    className="fill-brand-subtle-pressed"
                  />
                  <rect width={6} height={12} className="fill-highlight" />
                </pattern>
              </defs>
              {Array.from({ length: GRID_LINES }, (_, i) => {
                const gy = MARGIN.top + (i * plotH) / (GRID_LINES - 1)
                return (
                  <line
                    key={i}
                    x1={0}
                    x2={width}
                    y1={gy}
                    y2={gy}
                    className="stroke-line-subtlest"
                    strokeDasharray="4 4"
                  />
                )
              })}
              {bars.map((b, i) => {
                const h = (b.value / max) * plotH
                const bx = i * slot + (slot - barW) / 2
                const isSelected = b.key === selected
                return (
                  <g key={b.key}>
                    {h > 0 && (
                      <path
                        d={barPath(bx, baseY - h, barW, h)}
                        className={isSelected ? undefined : "fill-neutral"}
                        fill={isSelected ? `url(#${patternId})` : undefined}
                      />
                    )}
                    {isSelected && (
                      <text
                        x={bx + barW / 2}
                        y={baseY - h - 8}
                        textAnchor="middle"
                        className="fill-fg type-body font-medium"
                      >
                        {formatNumber(b.value)}
                      </text>
                    )}
                  </g>
                )
              })}
            </svg>
          )}
          {/* Mỗi cột là một nút phủ cả chiều cao cột; nhãn loại cây nằm ở đáy nút. */}
          <div className="absolute inset-0 flex">
            {bars.map((b) => (
              <button
                key={b.key}
                type="button"
                aria-pressed={b.key === selected}
                aria-label={`${b.label}: ${formatValue(b.value)}`}
                title={b.label}
                onClick={() => onSelect(b.key)}
                // Nút nằm trên SVG nên không tô nền khi rê chuột (sẽ che cột); chỉ đậm nhãn.
                className="group flex min-w-0 flex-1 cursor-pointer flex-col justify-end rounded-md px-0.5 pb-1.5 outline-none focus-visible:ring-focus-brand"
              >
                <span
                  className={cn(
                    "block truncate text-center type-footnote",
                    b.key === selected
                      ? "font-medium text-fg"
                      : "text-fg-subtlest transition-colors duration-[var(--dur-fast)] ease-standard group-hover:text-fg"
                  )}
                >
                  {b.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
      <ul className="m-0 grid list-none p-0 md:hidden">
        {bars.map((b) => {
          const isSelected = b.key === selected
          return (
            <li key={b.key}>
              <button
                type="button"
                aria-pressed={isSelected}
                aria-label={`${b.label}: ${formatValue(b.value)}`}
                onClick={() => onSelect(b.key)}
                className="flex h-11 w-full cursor-pointer items-center gap-3 rounded-md px-2 text-left transition-colors duration-[var(--dur-fast)] ease-standard outline-none hover:bg-item-hover focus-visible:ring-focus-brand"
              >
                <span
                  className={cn(
                    "w-24 shrink-0 truncate type-footnote",
                    isSelected ? "font-medium text-fg" : "text-fg-subtlest"
                  )}
                >
                  {b.label}
                </span>
                <span aria-hidden className="h-4 min-w-0 flex-1">
                  <span
                    className={cn(
                      "block h-full rounded-r-xs",
                      isSelected ? "bg-stripe-brand" : "bg-neutral"
                    )}
                    style={{ width: `${(b.value / max) * 100}%` }}
                  />
                </span>
                <span
                  className={cn(
                    "shrink-0 text-right type-footnote tabular-nums",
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
