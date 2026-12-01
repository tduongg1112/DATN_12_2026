"use client"

import * as React from "react"

import { FilterChipGroup } from "@/components/ds/filter-chip"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import type { ApiError } from "@/lib/api"
import { DIAGNOSIS_TEXT } from "@/lib/diagnosis/text"
import { useText } from "@/lib/i18n"
import type { CropSummary } from "@/lib/types/library"
import { cn } from "@/lib/utils"

import { RequiredTag, StepLayout } from "./step-card"

/**
 * Bước 1 "Loại cây" (US-04, OQ-05; design_system/screens/diagnosis.md S1 bản 2.1): chọn một
 * loại cây bằng chip lựa chọn cỡ 40 (DS 7.7), bắt buộc. Header đánh số "1", tag "Bắt buộc",
 * mô tả. Chưa chọn thì là card nổi bật kiểu B (DS 7.8); đã chọn thì ô số thành dấu tích,
 * góc phải "Đã chọn: {tên}". Không khoá bước 2 (DS2-26 b): kiểm tra vẫn ở lúc bấm "Tiếp tục".
 * Lỗi hiện ngay dưới hàng chip, viền các chip đổi `border-line-danger` (`invalid`,
 * ui-design-rules mục 2). Nằm cố định đầu cột trái từ S1 tới S4; `disabled` khoá hàng chip
 * khi đang gửi hoặc đang báo lỗi gửi. `ref` trỏ vào card để nơi dùng cuộn tới và focus.
 */
export function CropPicker({
  ref,
  crops,
  loadError,
  onReload,
  value,
  onChange,
  error,
  note = null,
  disabled = false,
  className,
}: {
  ref?: React.Ref<HTMLDivElement>
  crops: CropSummary[] | undefined
  loadError: ApiError | undefined
  onReload: () => void
  value: number | null
  onChange: (cropId: number) => void
  error: string | null
  /** Dòng phụ dưới tiêu đề, vd "Chẩn đoán cho cây {tên}" khi loại cây bị khoá theo cây. */
  note?: string | null
  disabled?: boolean
  className?: string
}) {
  const T = useText(DIAGNOSIS_TEXT)
  const errorId = React.useId()

  let body: React.ReactNode
  if (loadError && !crops) {
    body = (
      <div role="alert" className="grid justify-items-start gap-3">
        <p className="m-0 type-body text-fg">{loadError.message}</p>
        <Button
          variant="secondary-gray"
          size="sm"
          className="max-md:h-10 max-md:px-4 max-md:type-title"
          onClick={onReload}
        >
          {T.RETRY}
        </Button>
      </div>
    )
  } else if (!crops) {
    body = (
      <div className="flex gap-2" aria-hidden>
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-10 w-24 rounded-full" />
        ))}
      </div>
    )
  } else {
    body = (
      <div aria-describedby={error ? errorId : undefined} className="min-w-0">
        <FilterChipGroup<number | null>
          label={T.CROP_TITLE}
          options={crops.map((c) => ({ value: c.id, label: c.name }))}
          value={value}
          onChange={(id) => id !== null && onChange(id)}
          disabled={disabled}
          invalid={Boolean(error)}
          size="choice"
        />
      </div>
    )
  }

  const selected = crops?.find((c) => c.id === value) ?? null
  return (
    <Card
      ref={ref}
      highlight={crops && !selected ? "ring" : undefined}
      className={cn(
        "min-w-0 scroll-mt-[calc(var(--size-topbar)+24px)]",
        className
      )}
    >
      <StepLayout
        step={1}
        done={selected !== null}
        title={T.CROP_TITLE}
        tag={<RequiredTag>{T.REQUIRED}</RequiredTag>}
        aside={
          selected && (
            <>
              {T.SELECTED_PREFIX}{" "}
              <span className="font-bold text-fg">{selected.name}</span>
            </>
          )
        }
        description={
          <>
            {T.CROP_HINT}
            {/* Chẩn đoán từ hồ sơ cây: dòng "Chẩn đoán cho cây {tên}" (my_plants). */}
            {note && <span className="block">{note}</span>}
          </>
        }
      >
        {body}
        {error && (
          <p
            id={errorId}
            role="alert"
            className="m-0 -mt-2 type-footnote text-fg-danger"
          >
            {error}
          </p>
        )}
      </StepLayout>
    </Card>
  )
}
