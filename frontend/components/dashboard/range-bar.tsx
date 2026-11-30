"use client"

import * as React from "react"

import { Segmented, type SegmentOption } from "@/components/ds/segmented"
import { FIELD_CONTROL_CLASS, FIELD_SIZE_CLASS } from "@/components/ui/input"
import {
  customRangeError,
  formatDay,
  PRESET_DAYS,
  toDateInput,
  type DashboardRange,
  type PresetDays,
  type RangeBounds,
} from "@/lib/dashboard/range"
import { DASHBOARD_TEXT as T } from "@/lib/dashboard/text"
import { parseDateInput } from "@/lib/history/dates"
import { cn } from "@/lib/utils"

type RangeOption = PresetDays | "custom"

const OPTIONS: SegmentOption<RangeOption>[] = [
  ...PRESET_DAYS.map((days) => ({
    value: days,
    label: { 7: T.RANGE_7, 30: T.RANGE_30, 90: T.RANGE_90 }[days],
  })),
  { value: "custom", label: T.RANGE_CUSTOM },
]

/**
 * Hàng khoảng thời gian của S1 (US-02, BR-01; design_system/screens/dashboard.md): `Segmented`
 * "7 ngày" · "30 ngày" · "90 ngày" · "Tuỳ chọn". "Tuỳ chọn" hiện hai ô ngày (như bộ lọc ngày
 * của `history`), `max` là hôm nay; ngày bắt đầu sau ngày kết thúc hoặc quá 366 ngày thì báo
 * lỗi dưới hai ô và không đổi khoảng. Dưới hàng là dòng "Từ dd/MM/yyyy đến dd/MM/yyyy".
 * `disabled`: đang tải lại, khoá `Segmented` và ô ngày.
 */
export function RangeBar({
  range,
  bounds,
  today,
  onChange,
  disabled,
}: {
  range: DashboardRange
  bounds: RangeBounds
  /** Hôm nay `yyyy-MM-dd` (giờ máy), giới hạn trên của ô ngày. */
  today: string
  onChange: (range: DashboardRange) => void
  disabled: boolean
}) {
  const urlDates = {
    fromDate: toDateInput(bounds.firstDay),
    toDate: toDateInput(bounds.lastDay),
  }
  const [draft, setDraft] = React.useState(urlDates)
  // Khoảng trên URL đổi từ ngoài (chọn mốc khác, nút quay lại) thì hai ô theo URL.
  // `pushedKey`: khoảng ô ngày vừa ghi lên URL; URL cập nhật muộn không được ghi đè chữ người
  // dùng đang sửa tiếp ở ô còn lại.
  const urlKey = `${urlDates.fromDate}|${urlDates.toDate}`
  const [seenKey, setSeenKey] = React.useState(urlKey)
  const [pushedKey, setPushedKey] = React.useState<string | null>(null)
  if (urlKey !== seenKey) {
    setSeenKey(urlKey)
    setPushedKey(null)
    if (urlKey !== pushedKey) setDraft(urlDates)
  }

  const errorId = React.useId()
  const error = customRangeError(draft.fromDate, draft.toDate)
  const message =
    error === "order"
      ? T.DATE_ORDER
      : error === "tooLong"
        ? T.DATE_TOO_LONG
        : null

  function selectOption(option: RangeOption) {
    // "Tuỳ chọn": bắt đầu từ khoảng đang xem, rồi người dùng sửa hai ô.
    onChange(
      option === "custom"
        ? { kind: "custom", ...urlDates }
        : { kind: "preset", days: option }
    )
  }

  function changeDate(next: { fromDate: string; toDate: string }) {
    // Gõ tay ngày sau hôm nay (ô ngày có `max`): lấy hôm nay, ghi lại vào ô, rồi mới kiểm
    // lỗi, để ô luôn hiện đúng khoảng đang xem (fe-coding-rules mục 7).
    const fixed = {
      fromDate: next.fromDate > today ? today : next.fromDate,
      toDate: next.toDate > today ? today : next.toDate,
    }
    setDraft(fixed)
    if (
      !parseDateInput(fixed.fromDate) ||
      !parseDateInput(fixed.toDate) ||
      customRangeError(fixed.fromDate, fixed.toDate)
    ) {
      return
    }
    setPushedKey(`${fixed.fromDate}|${fixed.toDate}`)
    onChange({ kind: "custom", ...fixed })
  }

  return (
    <div className="grid grid-cols-1 gap-2">
      <div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-start lg:justify-between lg:gap-4">
        <Segmented<RangeOption>
          options={OPTIONS}
          value={range.kind === "custom" ? "custom" : range.days}
          onChange={selectOption}
          label={T.RANGE_LABEL}
          disabled={disabled}
          className="max-md:w-full max-md:[&>button]:flex-1 max-md:[&>button]:justify-center"
        />
        {range.kind === "custom" && (
          <div className="grid min-w-0 gap-1">
            <div className="grid grid-cols-2 gap-2 lg:flex">
              <DateField
                label={T.FROM_DATE}
                value={draft.fromDate}
                max={draft.toDate || today}
                invalid={Boolean(message)}
                describedBy={message ? errorId : undefined}
                disabled={disabled}
                onChange={(fromDate) => changeDate({ ...draft, fromDate })}
              />
              <DateField
                label={T.TO_DATE}
                value={draft.toDate}
                min={draft.fromDate || undefined}
                max={today}
                invalid={Boolean(message)}
                describedBy={message ? errorId : undefined}
                disabled={disabled}
                onChange={(toDate) => changeDate({ ...draft, toDate })}
              />
            </div>
            {message && (
              <p
                id={errorId}
                role="alert"
                className="m-0 type-footnote text-fg-danger"
              >
                {message}
              </p>
            )}
          </div>
        )}
      </div>
      <p className="m-0 type-footnote text-fg-subtlest">
        {T.RANGE_SUMMARY(formatDay(bounds.firstDay), formatDay(bounds.lastDay))}
      </p>
    </div>
  )
}

/**
 * Ô ngày như bộ lọc ngày của `history` (DS 7.2, OQ-42): từ 1024 nhãn bên trái ô, cách 8, ô
 * rộng 160; dưới 1024 nhãn nằm trên ô, hai ô chia đôi (mobile: ô cỡ L).
 */
function DateField({
  label,
  value,
  min,
  max,
  invalid,
  describedBy,
  disabled,
  onChange,
}: {
  label: string
  value: string
  min?: string
  max?: string
  invalid: boolean
  describedBy?: string
  disabled: boolean
  onChange: (value: string) => void
}) {
  const id = React.useId()
  return (
    <div className="grid min-w-0 gap-1 lg:flex lg:items-center lg:gap-2">
      <label
        htmlFor={id}
        className="type-body font-medium whitespace-nowrap text-fg-subtle"
      >
        {label}
      </label>
      <input
        id={id}
        type="date"
        value={value}
        min={min}
        max={max}
        // Khoá bằng `readOnly` (không dùng `disabled`) để ô đang gõ không mất focus khi tải lại.
        readOnly={disabled}
        aria-disabled={disabled || undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onChange={(e) => onChange(e.target.value)}
        className={cn(FIELD_CONTROL_CLASS, FIELD_SIZE_CLASS.md, "lg:w-40")}
      />
    </div>
  )
}
