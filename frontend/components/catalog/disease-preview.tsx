"use client"

import * as React from "react"
import { Dialog } from "@base-ui/react/dialog"
import { X } from "lucide-react"

import { Alert } from "@/components/ds/alert"
import { IconButton } from "@/components/ds/icon-button"
import { DiseaseDetailContent } from "@/components/library/disease-detail-view"
import { useApiRequest } from "@/hooks/use-api-request"
import { catalogApi } from "@/lib/api/catalog"
import { CATALOG_TEXT } from "@/lib/catalog/text"
import { useText } from "@/lib/i18n"
import type { PathogenGroup, Severity } from "@/lib/types/domain"
import type { CropSummary, DiseaseDetail } from "@/lib/types/library"

export interface PreviewSource {
  id: number | null
  crop: CropSummary
  name: string
  pathogen: string
  pathogenGroup: PathogenGroup
  severity: Severity
  summary: string
  symptoms: string
  causes: string
  prevention: string
  treatment: string
  images: { url: string; caption: string }[]
  /** Bệnh đang công khai thì không hiện dải "Bản xem trước". */
  published: boolean
}

const textOrNull = (value: string) => value.trim() || null

/**
 * S3 Xem trước (US-04, BR-07; OQ-58; design_system/screens/catalog.md): lớp phủ toàn màn nền
 * `canvas` dựng trang chi tiết bệnh của người dùng từ **nội dung đang nhập** (chưa lưu), bằng
 * chính `DiseaseDetailContent`. Thanh trên dính khi cuộn (nút đóng + tiêu đề), nội dung trong
 * khung 1216 như khu người dùng. "Các bệnh liên quan" lấy từ B7 theo loại cây và nhóm tác
 * nhân đang chọn; lỗi thì ẩn phần đó. Giữ tiêu điểm bên trong, Esc để đóng (DS 7.11).
 */
export function DiseasePreview({
  open,
  onOpenChange,
  source,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  source: PreviewSource
}) {
  const T = useText(CATALOG_TEXT)
  const related = useApiRequest(
    open
      ? `related|${source.crop.id}|${source.pathogenGroup}|${source.id ?? 0}`
      : null,
    (signal) =>
      catalogApi.related(
        {
          cropId: source.crop.id,
          pathogenGroup: source.pathogenGroup,
          excludeId: source.id ?? undefined,
        },
        signal
      )
  )

  const disease: DiseaseDetail = {
    id: source.id ?? 0,
    name: source.name.trim(),
    pathogen: textOrNull(source.pathogen),
    pathogenGroup: source.pathogenGroup,
    crop: source.crop,
    severity: source.severity,
    summary: textOrNull(source.summary),
    symptoms: textOrNull(source.symptoms),
    causes: textOrNull(source.causes),
    prevention: textOrNull(source.prevention),
    treatment: textOrNull(source.treatment),
    images: source.images.map((img) => ({
      url: img.url,
      caption: textOrNull(img.caption),
    })),
    related: related.error ? [] : (related.data ?? []),
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Popup className="fixed inset-0 z-[var(--z-modal)] overflow-y-auto bg-canvas outline-none">
          {/*
           * Thanh trên riêng của lớp phủ xem trước: cao 64, nền `surface`, viền dưới. Khung trang
           * v4 không có thanh trên (DS4-08) nên chiều cao ghi thẳng `h-16`; v4 chưa có khung
           * Figma cho màn này.
           */}
          <div className="sticky top-0 z-10 border-b border-line-subtlest bg-surface">
            <div className="mx-auto flex h-16 w-full max-w-(--size-container) items-center gap-3 px-4 md:px-6 lg:px-8">
              <IconButton
                label={T.CLOSE_PREVIEW}
                variant="tertiary-gray"
                tooltipSide="bottom"
                onClick={() => onOpenChange(false)}
              >
                <X aria-hidden />
              </IconButton>
              <Dialog.Title className="m-0 type-subsection text-fg">
                {T.PREVIEW}
              </Dialog.Title>
            </div>
          </div>
          <div className="mx-auto w-full max-w-(--size-container) px-4 pt-6 pb-12 md:px-6 md:pt-8 lg:px-8">
            {!source.published && (
              <Alert tone="info" className="mb-6">
                {T.PREVIEW_NOTE}
              </Alert>
            )}
            <DiseaseDetailContent disease={disease} preview />
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
