"use client"

import * as React from "react"
import { CircleCheck } from "lucide-react"

import { FilterChipGroup } from "@/components/ds/filter-chip"
import { Button, BUTTON_TOUCH_CLASS } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import type { ApiError } from "@/lib/api"
import { DIAGNOSIS_TEXT } from "@/lib/diagnosis/text"
import { useText } from "@/lib/i18n"
import type { CropSummary } from "@/lib/types/library"
import { cn } from "@/lib/utils"

import { RequiredTag, StepLayout } from "./step-card"

/**
 * Bước 1 "Loại cây" (US-04, OQ-05; design_system/screens/diagnosis.md S1; bản v4, Figma U2, M2):
 * chọn một loại cây, bắt buộc. Header: ô số "1" (đã chọn thì thành dấu tích Sprout), tiêu đề, tag
 * "Bắt buộc"; từ 768 "Đã chọn: {tên}" màu Leaf có icon tích ở góc phải, dưới 768 nằm dưới hàng chọn.
 * Bản vẽ v4 dùng ô ảnh cho từng loại cây, nhưng API L1 không trả ảnh loại cây và repo chưa có bộ
 * ảnh, nên vẫn là chip lựa chọn cỡ 40 (DS 7.7; giữ quyết định v3; sổ quyết định cũ ở docs/ui_v4_migration.md mục 6),
 * xuống dòng ở mọi bề rộng. Không khoá bước 2 (DS2-26 b): kiểm tra vẫn ở lúc bấm "Tiếp tục".
 * Chưa chọn thì card nổi bật (`highlight="ring"`). Lỗi hiện ngay dưới hàng chip, viền chip đổi
 * `border-line-danger` (`invalid`). Nằm cố định đầu cột trái từ S1 tới S4; `disabled` khoá hàng
 * chip khi đang gửi hoặc đang báo lỗi gửi. `ref` trỏ vào card để nơi dùng cuộn tới và focus.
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
          className={BUTTON_TOUCH_CLASS}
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
          // 7 loại cây: xuống dòng cả dưới 768 để thấy đủ lựa chọn (Figma M2), không cuộn ngang.
          className="flex-wrap overflow-visible py-0"
        />
      </div>
    )
  }

  const selected = crops?.find((c) => c.id === value) ?? null
  const selectedLine = selected && (
    <span className="inline-flex items-center gap-1.5 text-fg-brand">
      <CircleCheck aria-hidden className="size-4 shrink-0" />
      <span>
        {T.SELECTED_PREFIX} <span className="font-medium">{selected.name}</span>
      </span>
    </span>
  )
  return (
    <Card
      ref={ref}
      highlight={crops && !selected ? "ring" : undefined}
      className={cn(
        "min-w-0 scroll-mt-[calc(var(--size-topnav)+16px)] md:scroll-mt-6",
        className
      )}
    >
      <StepLayout
        step={1}
        done={selected !== null}
        title={T.CROP_TITLE}
        tag={<RequiredTag>{T.REQUIRED}</RequiredTag>}
        aside={selectedLine}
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
        {/* Dưới 768 "Đã chọn: {tên}" nằm dưới hàng chip (Figma M2). */}
        {selectedLine && (
          <p className="m-0 type-body-sm md:hidden">{selectedLine}</p>
        )}
      </StepLayout>
    </Card>
  )
}
