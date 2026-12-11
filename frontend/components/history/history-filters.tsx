"use client"

import * as React from "react"

import { DateField } from "@/components/ds/date-field"
import { FilterChipSelect } from "@/components/ds/filter-chip"
import { SearchField } from "@/components/ds/search-field"
import { Segmented, type SegmentOption } from "@/components/ds/segmented"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { RESULT_STATUS_DISPLAY } from "@/lib/diagnosis/text"
import { HISTORY_TEXT } from "@/lib/history/text"
import { UI_TEXT, useText } from "@/lib/i18n"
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
  hasFilter?: boolean
  onClearFilters?: () => void
  className?: string
}

/**
 * Nội dung thanh lọc kính của S1 (BR-03; design_system/screens/history.md S1; bản v4 Figma U4,
 * M4). Các nhóm cách nhau 12. Từ 1024: hàng 1 là ô tìm co giãn hết chỗ và lọc loại cây (chip
 * "Tất cả" + chip sổ "Chọn loại cây", DS2-19); hàng 2 là segmented dạng kết quả bên trái và
 * khoảng ngày bên phải (`DateField`, DS2-28, OQ-42). Dưới 1024 (M4): ô tìm rộng hết, rồi hàng
 * chip, segmented (cuộn ngang khi không đủ chỗ), hai ô ngày chia đôi có nhãn ở trên. Nút
 * "Chọn" nằm ở hàng tiêu đề trang (v4), không còn ở đây.
 */
export function HistoryFilters(props: HistoryFiltersProps) {
  const T = useText(HISTORY_TEXT)
  const ui = useText(UI_TEXT)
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
    <div className={cn("grid grid-cols-1 gap-3", props.className)}>
      {/* Mốc 1024 như bảng (screens/history.md): dưới 1024 ô tìm rộng hết một hàng. */}
      <div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-center">
        <SearchField
          value={props.text}
          onChange={props.onTextChange}
          label={T.SEARCH_LABEL}
          clearLabel={T.CLEAR_SEARCH}
          maxLength={QUERY_MAX_LENGTH}
          className="md:w-full lg:min-w-0 lg:flex-1"
        />
        {/* Cặp chip không co, giữ một hàng. */}
        <div className="flex min-w-0 shrink-0 items-center">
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
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-start lg:justify-between">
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
          <div className="grid grid-cols-1 gap-2 min-[23.75rem]:grid-cols-2 lg:flex lg:items-center">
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
            {props.hasFilter && props.onClearFilters && (
              <Button
                type="button"
                variant="link"
                size="sm"
                className="justify-self-start lg:ml-1"
                onClick={props.onClearFilters}
              >
                {ui.CLEAR_FILTERS}
              </Button>
            )}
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
 * trái ô, cách 8, thẳng giữa ô cao 48, ô rộng 160; dưới 1024 nhãn nằm trên ô, hai ô chia đôi
 * (dưới 380 xếp dọc). Lỗi khoảng ngày do thanh lọc hiện một lần dưới hai ô; ô tự báo "Ngày không
 * hợp lệ" khi gõ sai.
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
        className="type-body font-medium whitespace-nowrap text-fg-subtle lg:leading-12"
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
