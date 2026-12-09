"use client"

import {
  Camera,
  Focus,
  Image as ImageIcon,
  ImagePlus,
  Leaf,
  SunMedium,
} from "lucide-react"

import { ImageDropzone } from "@/components/ds/image-dropzone"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardDescription,
  CardHeading,
  CardTitle,
} from "@/components/ui/card"
import { CAPTURE_GUIDE, DIAGNOSIS_TEXT } from "@/lib/diagnosis/text"
import { useText } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { StepLayout } from "./step-card"

const GUIDE_ICONS = [Leaf, Focus, SunMedium, ImageIcon]

/**
 * Nguồn ảnh ở S1 (US-01, US-02; BR-01, BR-04; design_system/screens/diagnosis.md S1 bản 2.1).
 * - Từ 768: card bước 2 "Tải ảnh lá cây" (ô số "2", mô tả "JPG, PNG, tối đa 10 MB"), vùng tải
 *   ảnh DS 7.17 bản 2.1 với nút Primary L "Tải ảnh lên" và Secondary Gray L "Chụp ảnh" trong
 *   khung. Không khoá khi chưa chọn loại cây (DS2-26 b).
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
  const T = useText(DIAGNOSIS_TEXT)
  return (
    <div className={cn("min-w-0", className)}>
      <Card className="hidden md:flex">
        <StepLayout
          step={2}
          title={T.UPLOAD_STEP_TITLE}
          description={T.FILE_RULES}
        >
          <ImageDropzone
            title={T.DROP_HINT}
            browseLabel={T.UPLOAD}
            browseIcon={<ImagePlus aria-hidden />}
            secondaryAction={{
              label: T.TAKE_PHOTO,
              icon: <Camera aria-hidden />,
              onClick: onOpenCamera,
            }}
            onBrowse={onBrowse}
            onDropFile={onDropFile}
            error={error}
            disabled={busy}
          />
        </StepLayout>
      </Card>

      <div data-on="canvas" className="grid gap-3 md:hidden">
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
 * Card "Hướng dẫn chụp" (BR-01, FL DIAG-01; DS 8 bản 2.1): tiêu đề L2, mô tả, đường chia; mỗi
 * mục là icon 20 `icon-brand` trong ô tròn 40 nền `bg-brand-subtle`, tiêu đề L3 và mô tả
 * `type-body text-fg-subtle`, các mục cách nhau 20. Mô tả từng mục hiện là chữ tạm (C6).
 */
export function CaptureGuide({ className }: { className?: string }) {
  const T = useText(DIAGNOSIS_TEXT)
  const guide = useText(CAPTURE_GUIDE)
  return (
    <Card className={className}>
      <CardHeading>
        <CardTitle level="section">{T.GUIDE_TITLE}</CardTitle>
        <CardDescription>{T.GUIDE_HINT}</CardDescription>
      </CardHeading>
      <ul className="m-0 grid list-none gap-5 border-t border-line-subtlest p-0 pt-4 md:max-lg:grid-cols-2 md:max-lg:gap-x-6">
        {guide.map((item, i) => {
          const Icon = GUIDE_ICONS[i]
          return (
            <li key={item.title} className="flex items-start gap-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-subtle text-icon-brand">
                <Icon aria-hidden className="size-5" />
              </span>
              <div className="grid min-w-0 gap-1">
                <h3 className="m-0 type-subsection text-fg">{item.title}</h3>
                <p className="m-0 type-body text-fg-subtle">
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
