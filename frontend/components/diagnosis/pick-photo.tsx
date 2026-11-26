"use client"

import {
  Camera,
  Focus,
  Image as ImageIcon,
  Leaf,
  SunMedium,
} from "lucide-react"

import { ImageDropzone } from "@/components/ds/image-dropzone"
import { Button } from "@/components/ui/button"
import { Card, CardTitle } from "@/components/ui/card"
import { CAPTURE_GUIDE, DIAGNOSIS_TEXT as T } from "@/lib/diagnosis/text"
import { cn } from "@/lib/utils"

const GUIDE_ICONS = [Leaf, Focus, SunMedium, ImageIcon]

/**
 * Nguồn ảnh ở S1 (US-01, US-02; BR-01, BR-04; design_system/screens/diagnosis.md).
 * - Từ 768: card chứa vùng tải ảnh (DS 7.17, nút chính "Tải ảnh lên"), dưới khung là nút
 *   Secondary Gray "Chụp ảnh" mở webcam.
 * - Dưới 768: không có vùng kéo thả; nút chính là "Chụp ảnh" (DS2-15), nút phụ "Tải ảnh lên".
 */
export function PhotoSource({
  onBrowse,
  onDropFile,
  onOpenCamera,
  error,
  busy,
  className,
}: {
  onBrowse: () => void
  onDropFile: (file: File) => void
  onOpenCamera: () => void
  error: string | null
  busy: boolean
  className?: string
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <Card className="hidden md:flex">
        <ImageDropzone
          title={T.DROP_HINT}
          browseLabel={T.UPLOAD}
          hint={T.FILE_RULES}
          onBrowse={onBrowse}
          onDropFile={onDropFile}
          error={error}
          disabled={busy}
        />
        <Button
          variant="secondary-gray"
          className="self-center"
          onClick={onOpenCamera}
          disabled={busy}
        >
          <Camera aria-hidden />
          {T.TAKE_PHOTO}
        </Button>
      </Card>

      <div className="grid gap-3 md:hidden">
        <Button size="lg" onClick={onOpenCamera} disabled={busy}>
          <Camera aria-hidden />
          {T.TAKE_PHOTO}
        </Button>
        <Button
          size="lg"
          variant="secondary-gray"
          onClick={onBrowse}
          disabled={busy}
        >
          {T.UPLOAD}
        </Button>
        {error && (
          <p role="alert" className="m-0 type-footnote text-fg-danger">
            {error}
          </p>
        )}
      </div>
    </div>
  )
}

/**
 * Card "Hướng dẫn chụp" (BR-01, FL DIAG-01; DS 8): mỗi mục là icon trong ô tròn 40, tiêu đề
 * `type-body font-medium` và mô tả `type-footnote`. Mô tả hiện là chữ tạm (C6).
 */
export function CaptureGuide({ className }: { className?: string }) {
  return (
    <Card className={className}>
      <CardTitle>{T.GUIDE_TITLE}</CardTitle>
      <ul className="m-0 grid list-none gap-4 p-0 md:max-lg:grid-cols-2 md:max-lg:gap-x-6">
        {CAPTURE_GUIDE.map((item, i) => {
          const Icon = GUIDE_ICONS[i]
          return (
            <li key={item.title} className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-subtlest text-icon-brand">
                <Icon aria-hidden className="size-5" />
              </span>
              <div className="grid min-w-0 gap-0.5">
                <p className="m-0 type-body font-medium text-fg">{item.title}</p>
                <p className="m-0 type-footnote text-fg-subtle">
                  {item.description}
                </p>
              </div>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
