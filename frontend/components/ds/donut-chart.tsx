import * as React from "react"
import Link from "next/link"
import { ChevronRight } from "lucide-react"

import { cn } from "@/lib/utils"

/** Màu chuỗi theo DS 2.5 (`chart-1` → `chart-3`); viết đủ tên class để Tailwind sinh CSS. */
const SERIES = {
  "chart-1": { stroke: "stroke-chart-1", swatch: "bg-chart-1" },
  "chart-2": { stroke: "stroke-chart-2", swatch: "bg-chart-2" },
  "chart-3": { stroke: "stroke-chart-3", swatch: "bg-chart-3" },
} as const

export type DonutColor = keyof typeof SERIES

export interface DonutSegment {
  key: string
  label: string
  value: number
  color: DonutColor
  /** Hàng chú giải là liên kết (vd sang danh sách đã lọc). */
  href?: string
}

const SIZE = 160
const THICKNESS = 18
const GAP = 3
const RADIUS = (SIZE - THICKNESS) / 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

/**
 * Biểu đồ tròn (DS 7.19 bản 2.1, TD-34; design_system/screens/dashboard.md): vành dày 18 (
 * Figma D1; bản 2.1 dày 28), các phần cách nhau khe 3 (lộ nền `surface` của card). Giữa vành là
 * tổng `type-h2 type-num font-medium` và đơn vị. Chú giải là các hàng bấm được (cao 32, dưới 768
 * cao 44): chấm tròn 10, nhãn, số và phần trăm (`type-num`).
 * Không bấm vào từng lát. Vành `aria-hidden`; số liệu đọc qua bảng `sr-only` và chú giải.
 */
export function DonutChart({
  segments,
  total,
  unit,
  label,
  formatCount,
  formatShare,
  columns,
  className,
}: {
  segments: DonutSegment[]
  total: number
  /** Đơn vị dưới số tổng, vd "lượt". */
  unit: string
  /** Tên biểu đồ cho trình đọc màn hình. */
  label: string
  formatCount: (value: number) => string
  /** Phần trăm từ tỷ lệ 0..1, vd "12,5%". */
  formatShare: (share: number) => string
  /** Tiêu đề ba cột của bảng ẩn: nhóm, số, phần trăm. */
  columns: [string, string, string]
  className?: string
}) {
  const visible = segments.filter((s) => s.value > 0)
  const gap = visible.length > 1 ? GAP : 0
  // Mỗi lát bắt đầu ở tổng độ dài các lát trước nó.
  const lengths = visible.map((s) => (s.value / total) * CIRCUMFERENCE)
  const arcs = visible.map((s, i) => ({
    key: s.key,
    color: s.color,
    dash: Math.max(0, lengths[i] - gap),
    offset: lengths.slice(0, i).reduce((sum, l) => sum + l, 0),
  }))

  return (
    <div className={cn("grid justify-items-center gap-4", className)}>
      <div className="relative size-40">
        <svg
          width={SIZE}
          height={SIZE}
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          aria-hidden
          className="-rotate-90"
        >
          {arcs.map((a) => (
            <circle
              key={a.key}
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              strokeWidth={THICKNESS}
              strokeDasharray={`${a.dash} ${CIRCUMFERENCE - a.dash}`}
              strokeDashoffset={-a.offset}
              className={SERIES[a.color].stroke}
            />
          ))}
        </svg>
        <div
          aria-hidden
          className="absolute inset-0 grid place-content-center justify-items-center"
        >
          <span className="type-num type-h2 font-medium text-fg">
            {formatCount(total)}
          </span>
          <span className="type-footnote text-fg-subtlest">{unit}</span>
        </div>
      </div>

      <ul className="m-0 grid w-full list-none gap-0.5 p-0">
        {segments.map((s) => {
          const share = total > 0 ? s.value / total : 0
          const content = (
            <>
              <span
                aria-hidden
                className={cn(
                  "size-2.5 shrink-0 rounded-full",
                  SERIES[s.color].swatch
                )}
              />
              <span className="min-w-0 flex-1 truncate type-body text-fg">
                {s.label}
              </span>
              <span className="type-num type-body font-medium text-fg">
                {formatCount(s.value)}
              </span>
              <span className="w-14 text-right type-num type-body text-fg-subtle">
                {formatShare(share)}
              </span>
              {s.href && (
                <ChevronRight
                  aria-hidden
                  className="size-4 shrink-0 text-icon-subtle"
                />
              )}
            </>
          )
          const rowClass = "flex h-11 items-center gap-2 rounded-md px-2 md:h-8"
          return (
            <li key={s.key}>
              {s.href ? (
                <Link
                  href={s.href}
                  className={cn(
                    rowClass,
                    "transition-colors duration-[var(--dur-fast)] ease-standard outline-none hover:bg-item-hover focus-visible:ring-focus-brand"
                  )}
                >
                  {content}
                </Link>
              ) : (
                <div className={rowClass}>{content}</div>
              )}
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
              {columns.map((c) => (
                <th key={c} scope="col">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {segments.map((s) => (
              <tr key={s.key}>
                <th scope="row">{s.label}</th>
                <td>{formatCount(s.value)}</td>
                <td>{formatShare(total > 0 ? s.value / total : 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
