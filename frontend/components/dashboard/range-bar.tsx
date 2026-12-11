"use client"

import * as React from "react"

import { DateField } from "@/components/ds/date-field"
import { Segmented, type SegmentOption } from "@/components/ds/segmented"
import {
  customRangeError,
  PRESET_DAYS,
  toDateInput,
  type DashboardRange,
  type PresetDays,
  type RangeBounds,
} from "@/lib/dashboard/range"
import { DASHBOARD_TEXT, type DashboardText } from "@/lib/dashboard/text"
import { parseDateInput } from "@/lib/history/dates"
import { useText, type Localized } from "@/lib/i18n"

type RangeOption = PresetDays | "custom"

function rangeOptions(T: DashboardText): SegmentOption<RangeOption>[] {
  return [
    ...PRESET_DAYS.map((days) => ({
      value: days,
      label: { 7: T.RANGE_7, 30: T.RANGE_30, 90: T.RANGE_90 }[days],
    })),
    { value: "custom", label: T.RANGE_CUSTOM },
  ]
}

/** Lựa chọn của `Segmented` theo từng ngôn ngữ (dựng một lần, `useText` chọn bản đang dùng). */
const OPTIONS: Localized<SegmentOption<RangeOption>[]> = {
  vi: rangeOptions(DASHBOARD_TEXT.vi),
  en: rangeOptions(DASHBOARD_TEXT.en),
}

/** Hai ngày `yyyy-MM-dd` của khoảng đang xem (khoảng trên URL). */
function boundDates(bounds: RangeBounds) {
  return {
    fromDate: toDateInput(bounds.firstDay),
    toDate: toDateInput(bounds.lastDay),
  }
}

/**
 * Khoảng thời gian của S1 (US-02, BR-01; design_system/screens/dashboard.md):
 * `Segmented` "7 ngày", "30 ngày", "90 ngày", "Tuỳ chọn" đặt bên phải page header (P8). v4 (Figma
 * D1, MA1): rãnh là tấm kính (`glass`); từ 768 mục cao 32 nên cả thanh cao 40 như nút trong hàng
 * tiêu đề. Dưới 768 page header đưa nhóm này xuống dưới tiêu đề và `Segmented` rộng hết.
 * `disabled`: đang tải lại, khoá `Segmented`.
 */
export function RangeSegmented({
  range,
  bounds,
  onChange,
  disabled,
}: {
  range: DashboardRange
  bounds: RangeBounds
  onChange: (range: DashboardRange) => void
  disabled: boolean
}) {
  const T = useText(DASHBOARD_TEXT)
  const options = useText(OPTIONS)
  function selectOption(option: RangeOption) {
    // "Tuỳ chọn": bắt đầu từ khoảng đang xem, rồi người dùng sửa hai ô.
    onChange(
      option === "custom"
        ? { kind: "custom", ...boundDates(bounds) }
        : { kind: "preset", days: option }
    )
  }

  return (
    <Segmented<RangeOption>
      options={options}
      value={range.kind === "custom" ? "custom" : range.days}
      onChange={selectOption}
      label={T.RANGE_LABEL}
      disabled={disabled}
      variant="glass"
      className="max-md:w-full max-md:[&>button]:flex-1 max-md:[&>button]:justify-center"
    />
  )
}

/**
 * Hàng hai ô ngày khi chọn "Tuỳ chọn" (P8): ngay dưới page header, nằm thẳng trên nền trang
 * (`data-on="canvas"`), căn phải từ 1024. Ô ngày là
 * `DateField` `dd/mm/yyyy` (DS 7.2 bản 2.1, DS2-28) như bộ lọc ngày của `history`; `max` là
 * hôm nay. Ngày bắt đầu sau ngày kết thúc hoặc quá 366 ngày thì báo lỗi một lần dưới hai ô và
 * không đổi khoảng. `disabled`: đang tải lại, ô chỉ đọc.
 */
export function CustomRangeFields({
  bounds,
  today,
  onChange,
  disabled,
}: {
  bounds: RangeBounds
  /** Hôm nay `yyyy-MM-dd` (giờ máy), giới hạn trên của ô ngày. */
  today: string
  onChange: (range: DashboardRange) => void
  disabled: boolean
}) {
  const T = useText(DASHBOARD_TEXT)
  const urlDates = boundDates(bounds)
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

  function changeDate(next: { fromDate: string; toDate: string }) {
    // Gõ tay ngày sau hôm nay: lấy hôm nay, ghi lại vào ô, rồi mới kiểm lỗi, để ô luôn hiện
    // đúng khoảng đang xem (fe-coding-rules mục 7).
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
    <div data-on="canvas" className="grid min-w-0 gap-1 lg:justify-self-end">
      <div className="grid grid-cols-2 gap-2 lg:flex lg:gap-4">
        <LabeledDate
          label={T.FROM_DATE}
          value={draft.fromDate}
          max={draft.toDate || today}
          invalid={Boolean(message)}
          describedBy={message ? errorId : undefined}
          disabled={disabled}
          onChange={(fromDate) => changeDate({ ...draft, fromDate })}
        />
        <LabeledDate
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
  )
}

/**
 * Ô ngày có nhãn như bộ lọc ngày của `history` (OQ-42): từ 1024 nhãn bên trái ô, cách 8, ô
 * rộng 160; dưới 1024 nhãn nằm trên ô, hai ô chia đôi (mobile: ô cỡ L). Đang tải lại thì ô chỉ
 * đọc (không dùng `disabled`) để ô đang gõ không mất focus.
 */
function LabeledDate({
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
    <div className="grid min-w-0 gap-1 lg:flex lg:items-start lg:gap-2">
      <label
        htmlFor={id}
        className="type-body font-medium whitespace-nowrap text-fg-subtle lg:leading-8"
      >
        {label}
      </label>
      <DateField
        id={id}
        value={value}
        min={min}
        max={max}
        invalid={invalid}
        readOnly={disabled}
        aria-describedby={describedBy}
        onValueChange={onChange}
        className="lg:w-40"
      />
    </div>
  )
}
