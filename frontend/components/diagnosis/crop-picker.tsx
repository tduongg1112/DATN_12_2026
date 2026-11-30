"use client"

import * as React from "react"

import { FilterChipGroup } from "@/components/ds/filter-chip"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeading, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import type { ApiError } from "@/lib/api"
import { DIAGNOSIS_TEXT as T } from "@/lib/diagnosis/text"
import type { CropSummary } from "@/lib/types/library"
import { cn } from "@/lib/utils"

/**
 * Card "Loại cây" (US-04, OQ-05; design_system/screens/diagnosis.md S1, S3): chọn một loại
 * cây bằng chip lọc (DS 7.7), bắt buộc. Lỗi hiện ngay dưới hàng chip, viền các chip đổi
 * `border-line-danger` (`invalid`, ui-design-rules mục 2). Nằm cố định đầu cột
 * trái từ S1 tới S4; `disabled` khoá hàng chip khi đang gửi hoặc đang báo lỗi gửi.
 * `ref` trỏ vào card để nơi dùng cuộn tới và focus khi báo lỗi.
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
          <Skeleton key={i} className="h-8 w-24 rounded-full" />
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
        />
      </div>
    )
  }

  return (
    <Card ref={ref} className={cn("min-w-0 scroll-mt-20", className)}>
      <CardHeading>
        <CardTitle>{T.CROP_TITLE}</CardTitle>
        {note && <CardDescription>{note}</CardDescription>}
      </CardHeading>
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
    </Card>
  )
}
