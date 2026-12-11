"use client"

import * as React from "react"

import { useElementSize } from "@/hooks/use-element-size"
import { cn } from "@/lib/utils"

export interface LinePoint {
  /** Khoá của điểm (vd `yyyy-MM-dd`). */
  key: string
  value: number
}

const MARGIN = { top: 12, right: 12, bottom: 28, left: 36 }
/** Số đường lưới ngang (gồm đường 0). */
const GRID_LINES = 4

/**
 * Biểu đồ đường (DS 7.19, TD-34; design_system/screens/dashboard.md): SVG tự vẽ, lưới ngang
 * nét đứt, nhãn trục ngang ở điểm đầu, giữa, cuối; trục dọc ghi 0 và giá trị lớn nhất (nhãn trục
 * `type-num`). Đường dày 2 màu `chart-1`, vùng dưới đường tô `chart-2` (Sprout) nhạt dần và chỉ chấm điểm
 * đang chọn (Figma D1, MA1; bản 2.1 chấm mọi điểm khi từ 31 điểm trở xuống). Rê chuột hoặc
 * chạm chọn điểm gần nhất; bàn phím: vùng biểu đồ nhận focus, mũi tên trái phải đổi điểm. Điểm
 * đang chọn hiện tooltip sáng (DS 7.5). Vùng SVG `aria-hidden`; số liệu đọc qua bảng `sr-only`.
 */
export function LineChart({
  points,
  label,
  formatKey,
  formatShortKey,
  formatValue,
  formatAxis,
  columns,
  className,
}: {
  points: LinePoint[]
  /** Tên biểu đồ cho trình đọc màn hình (tiêu đề card). */
  label: string
  /** Nhãn đầy đủ của điểm (tooltip, bảng ẩn), vd `dd/MM/yyyy`. */
  formatKey: (key: string) => string
  /** Nhãn ngắn trên trục ngang, vd `dd/MM`. */
  formatShortKey: (key: string) => string
  /** Giá trị kèm đơn vị, vd "3 lượt". */
  formatValue: (value: number) => string
  /** Số trên trục dọc. */
  formatAxis: (value: number) => string
  /** Tiêu đề hai cột của bảng ẩn. */
  columns: [string, string]
  /** Chiều cao do nơi dùng đặt (vd `h-50 md:h-60`). */
  className?: string
}) {
  const [ref, { width, height }] = useElementSize<HTMLDivElement>()
  const gradientId = React.useId()
  const [active, setActive] = React.useState<number | null>(null)
  const [focused, setFocused] = React.useState(false)

  const n = points.length
  const plotW = Math.max(0, width - MARGIN.left - MARGIN.right)
  const plotH = Math.max(0, height - MARGIN.top - MARGIN.bottom)
  const max = Math.max(1, ...points.map((p) => p.value))
  const x = (i: number) =>
    MARGIN.left + (n <= 1 ? plotW / 2 : (i * plotW) / (n - 1))
  const y = (v: number) => MARGIN.top + plotH - (v / max) * plotH

  function nearest(clientX: number, rect: DOMRect): number {
    if (n <= 1) return 0
    const ratio = (clientX - rect.left - MARGIN.left) / plotW
    return Math.min(n - 1, Math.max(0, Math.round(ratio * (n - 1))))
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (n === 0) return
    const current = active ?? n - 1
    const next =
      event.key === "ArrowLeft"
        ? current - 1
        : event.key === "ArrowRight"
          ? current + 1
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? n - 1
              : null
    if (next === null) return
    event.preventDefault()
    setActive(Math.min(n - 1, Math.max(0, next)))
  }

  const path = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${x(i)},${y(p.value)}`)
    .join(" ")
  const baseY = MARGIN.top + plotH
  const area = `${path} L${x(n - 1)},${baseY} L${x(0)},${baseY} Z`
  const ticks = n === 0 ? [] : [...new Set([0, Math.floor((n - 1) / 2), n - 1])]
  const point = active === null ? null : points[active]

  return (
    <div className={cn("relative", className)}>
      <div
        ref={ref}
        role="group"
        aria-label={label}
        tabIndex={n > 0 ? 0 : undefined}
        onKeyDown={onKeyDown}
        onFocus={() => {
          setFocused(true)
          setActive((a) => a ?? (n > 0 ? n - 1 : null))
        }}
        onBlur={() => {
          setFocused(false)
          setActive(null)
        }}
        className="absolute inset-0 rounded-md outline-none focus-visible:ring-focus-brand"
      >
        {width > 0 && height > 0 && (
          <svg
            width={width}
            height={height}
            aria-hidden
            className="block touch-pan-y"
            onPointerMove={(e) =>
              setActive(
                nearest(e.clientX, e.currentTarget.getBoundingClientRect())
              )
            }
            onPointerDown={(e) =>
              setActive(
                nearest(e.clientX, e.currentTarget.getBoundingClientRect())
              )
            }
            onPointerLeave={() => {
              if (!focused) setActive(null)
            }}
          >
            {Array.from({ length: GRID_LINES }, (_, i) => {
              const gy = MARGIN.top + (i * plotH) / (GRID_LINES - 1)
              return (
                <line
                  key={i}
                  x1={MARGIN.left}
                  x2={MARGIN.left + plotW}
                  y1={gy}
                  y2={gy}
                  className="stroke-line-subtlest"
                  strokeDasharray="4 4"
                />
              )
            })}
            <text
              x={MARGIN.left - 8}
              y={y(max)}
              dy="0.35em"
              textAnchor="end"
              className="fill-fg-subtlest type-footnote type-num"
            >
              {formatAxis(max)}
            </text>
            <text
              x={MARGIN.left - 8}
              y={y(0)}
              dy="0.35em"
              textAnchor="end"
              className="fill-fg-subtlest type-footnote type-num"
            >
              {formatAxis(0)}
            </text>
            {ticks.map((i) => (
              <text
                key={i}
                x={x(i)}
                y={height - 8}
                textAnchor={
                  n > 1 && i === 0
                    ? "start"
                    : n > 1 && i === n - 1
                      ? "end"
                      : "middle"
                }
                className="fill-fg-subtlest type-footnote type-num"
              >
                {formatShortKey(points[i].key)}
              </text>
            ))}
            {active !== null && (
              <line
                x1={x(active)}
                x2={x(active)}
                y1={MARGIN.top}
                y2={MARGIN.top + plotH}
                className="stroke-line-subtle"
              />
            )}
            {n > 1 && (
              <>
                <defs>
                  <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopOpacity={0.5}
                      className="[stop-color:var(--chart-2)]"
                    />
                    <stop
                      offset="100%"
                      stopOpacity={0}
                      className="[stop-color:var(--chart-2)]"
                    />
                  </linearGradient>
                </defs>
                <path d={area} fill={`url(#${gradientId})`} />
              </>
            )}
            {n > 1 && (
              <path
                d={path}
                fill="none"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="stroke-chart-1"
              />
            )}
            {point && active !== null && (
              <circle
                cx={x(active)}
                cy={y(point.value)}
                r={4}
                strokeWidth={2}
                className="fill-chart-1 stroke-surface"
              />
            )}
          </svg>
        )}
        {point && active !== null && (
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute z-10 grid gap-0.5 rounded-md border border-line-subtlest bg-surface-overlay px-3 py-2 whitespace-nowrap shadow-overlay",
              x(active) < 80
                ? "translate-x-0"
                : x(active) > width - 80
                  ? "-translate-x-full"
                  : "-translate-x-1/2"
            )}
            style={{ left: x(active), top: Math.max(0, y(point.value) - 64) }}
          >
            <span className="type-footnote text-fg-subtle">
              {formatKey(point.key)}
            </span>
            <span className="type-body font-medium text-fg tabular-nums">
              {formatValue(point.value)}
            </span>
          </div>
        )}
      </div>
      {/* Điểm đang chọn bằng bàn phím: đọc cho trình đọc màn hình. */}
      <p className="sr-only" aria-live="polite">
        {focused && point
          ? `${formatKey(point.key)}: ${formatValue(point.value)}`
          : ""}
      </p>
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
            {points.map((p) => (
              <tr key={p.key}>
                <th scope="row">{formatKey(p.key)}</th>
                <td>{formatValue(p.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
