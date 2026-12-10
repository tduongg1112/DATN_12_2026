"use client"

import * as React from "react"

import { DateField } from "@/components/ds/date-field"
import { FilterChipSelect } from "@/components/ds/filter-chip"
import { SearchField } from "@/components/ds/search-field"
import { Segmented, type SegmentOption } from "@/components/ds/segmented"
import { Skeleton } from "@/components/ui/skeleton"
import { RESULT_STATUS_DISPLAY } from "@/lib/diagnosis/text"
import { HISTORY_TEXT } from "@/lib/history/text"
import { useText } from "@/lib/i18n"
import type { ResultType } from "@/lib/types/diagnosis"
import type { CropSummary } from "@/lib/types/library"
import { cn } from "@/lib/utils"

/** Cùng giới hạn với API (H1). */
const QUERY_MAX_LENGTH = 100
/** `Segmented` không nhận `null`: "Tất cả" dùng giá trị riêng. */
const ALL_RESULTS = "ALL"
type ResultOption = ResultType | typeof ALL_RESULTS
const RESULT_TYPES: ResultType[] = ["DISEASE", "HEALTHY", "UNCERTAIN"]

interface HistoryFiltersProps {
  text: string
  onTextChange: (value: string) => void
  /** `undefined`: đang tải (hiện khung chờ ở chỗ chip, tránh chip sổ hiện id thô). */
  crops: CropSummary[] | undefined
  cropId: number | null
  onCropChange: (cropId: number | null) => void
  resultType: ResultType | null
  onResultTypeChange: (resultType: ResultType | null) => void
  fromDate: string
  toDate: string
  onDateChange: (range: { fromDate: string; toDate: string }) => void
  /** Câu lỗi khi ngày bắt đầu sau ngày kết thúc. */
  dateError: string | null
  /** Nút "Chọn" / "Xong" ở cuối hàng 1 (v2.1, DS 6.5: thao tác trên dữ liệu nằm ở hàng công cụ). */
  selectButton?: React.ReactNode
  className?: string
}

/**
 * Hàng công cụ của S1 (BR-03; design_system/screens/history.md S1, v3 Figma U4): hàng 1 là
 * ô tìm 320, lọc loại cây (chip "Tất cả" + chip sổ "Chọn loại cây", DS2-19) và nút "Chọn" đẩy
 * sang phải; hàng 2 là segmented dạng kết quả và khoảng ngày (`DateField`, DS2-28, OQ-42).
 * Dưới 1024: ô tìm rộng hết; chip lọc và nút "Chọn" cùng hàng, không đủ chỗ (điện thoại, nút cỡ
 * L của v3) thì nút xuống dòng và vẫn căn phải, không làm hẹp ô tìm hay bẻ đôi cặp chip.
 * Segmented cuộn ngang khi không đủ chỗ (rule "hàng cuộn ngang trong grid").
 */
export function HistoryFilters(props: HistoryFiltersProps) {
  const T = useText(HISTORY_TEXT)
  const resultStatus = useText(RESULT_STATUS_DISPLAY)
  const dateErrorId = React.useId()
  const resultOptions: SegmentOption<ResultOption>[] = [
    { value: ALL_RESULTS, label: T.ALL },
    ...RESULT_TYPES.map((value) => ({
      value,
      label: resultStatus[value].label,
    })),
  ]

  return (
    <div className={cn("grid grid-cols-1 gap-4", props.className)}>
      {/* Mốc 1024 như bảng (screens/history.md): dưới 1024 ô tìm rộng hết một hàng. */}
      <div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-center lg:gap-4">
        <SearchField
          value={props.text}
          onChange={props.onTextChange}
          label={T.SEARCH_LABEL}
          clearLabel={T.CLEAR_SEARCH}
          maxLength={QUERY_MAX_LENGTH}
          className="md:w-full lg:w-80 lg:flex-none"
        />
        {/* Cặp chip không co (giữ một hàng); thiếu chỗ thì nút "Chọn" xuống dòng. */}
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
          {props.crops ? (
            <FilterChipSelect<number>
              options={props.crops.map((c) => ({ value: c.id, label: c.name }))}
              value={props.cropId}
              onChange={props.onCropChange}
              label={T.CROP_FILTER_LABEL}
              allLabel={T.ALL}
              placeholder={T.CHOOSE_CROP}
            />
          ) : (
            <Skeleton className="h-9 w-56 rounded-full" />
          )}
          {props.selectButton && (
            <div className="ml-auto shrink-0">{props.selectButton}</div>
          )}
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-start lg:justify-between lg:gap-x-4">
        <Segmented<ResultOption>
          options={resultOptions}
          value={props.resultType ?? ALL_RESULTS}
          onChange={(value) =>
            props.onResultTypeChange(value === ALL_RESULTS ? null : value)
          }
          label={T.RESULT_FILTER_LABEL}
          className="min-w-0"
        />
        <div className="grid min-w-0 gap-1">
          {/* Dưới 380 hai ô xếp dọc: chia đôi thì ô cỡ L không đủ chỗ cho "dd/mm/yyyy". */}
          <div className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-2 lg:flex">
            <LabeledDate
              label={T.FROM_DATE}
              value={props.fromDate}
              max={props.toDate || undefined}
              invalid={Boolean(props.dateError)}
              describedBy={props.dateError ? dateErrorId : undefined}
              onChange={(fromDate) =>
                props.onDateChange({ fromDate, toDate: props.toDate })
              }
            />
            <LabeledDate
              label={T.TO_DATE}
              value={props.toDate}
              min={props.fromDate || undefined}
              invalid={Boolean(props.dateError)}
              describedBy={props.dateError ? dateErrorId : undefined}
              onChange={(toDate) =>
                props.onDateChange({ fromDate: props.fromDate, toDate })
              }
            />
          </div>
          {props.dateError && (
            <p
              id={dateErrorId}
              role="alert"
              className="m-0 type-footnote text-fg-danger"
            >
              {props.dateError}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

/**
 * Ô ngày có nhãn (OQ-42): `DateField` dạng `dd/mm/yyyy` (DS 7.2, DS2-28). Từ 1024 nhãn nằm bên
 * trái ô, cách 8, ô rộng 160 cao 40 (cỡ M v3); dưới 1024 nhãn nằm trên ô, hai ô chia đôi (mobile:
 * ô cỡ L; dưới 380 xếp dọc). Lỗi khoảng ngày do toolbar hiện một lần dưới hai ô; ô tự báo "Ngày không hợp lệ" khi
 * gõ sai.
 */
function LabeledDate({
  label,
  value,
  min,
  max,
  invalid,
  describedBy,
  onChange,
}: {
  label: string
  value: string
  min?: string
  max?: string
  invalid: boolean
  describedBy?: string
  onChange: (value: string) => void
}) {
  const id = React.useId()
  return (
    <div className="grid min-w-0 gap-1 lg:flex lg:items-start lg:gap-2">
      <label
        htmlFor={id}
        className="type-body font-medium whitespace-nowrap text-fg-subtle lg:leading-10"
      >
        {label}
      </label>
      <DateField
        id={id}
        value={value}
        min={min}
        max={max}
        invalid={invalid}
        aria-describedby={describedBy}
        onValueChange={onChange}
        className="lg:w-40"
      />
    </div>
  )
}
