"use client"

import {
  Camera,
  Focus,
  Image as ImageIcon,
  ImagePlus,
  ImageUp,
  Leaf,
  SunMedium,
} from "lucide-react"

import { ImageDropzone } from "@/components/ds/image-dropzone"
import {
  illustrationSrc,
  USE_ILLUSTRATIONS,
} from "@/components/ds/states/illustrations"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { CAPTURE_GUIDE, DIAGNOSIS_TEXT } from "@/lib/diagnosis/text"
import { useText } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { StepLayout } from "./step-card"

const GUIDE_ICONS = [Leaf, Focus, SunMedium, ImageIcon]

/**
 * Nguồn ảnh ở S1 (US-01, US-02; BR-01, BR-04; design_system/screens/diagnosis.md S1; bản v4,
 * Figma U2, M2): card bước 2 "Tải ảnh lá cây". Không khoá khi chưa chọn loại cây (DS2-26 b).
 * - Từ 768: "JPG, PNG, tối đa 10 MB" ở góc phải header; vùng thả ảnh viền nét đứt (`ImageDropzone`)
 *   rộng hết card, trong khung có nút chính "Tải ảnh lên" và nút viền "Chụp ảnh".
 * - Dưới 768: không kéo thả nhưng vẫn là khung nét đứt bo 20 cùng kiểu: icon ảnh trong ô tròn
 *   trắng, nút chính "Chụp ảnh" (DS2-15) rồi nút viền "Tải ảnh lên", cả hai rộng hết; dòng định
 *   dạng ở cuối khung.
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
    <div className={cn("grid min-w-0", className)}>
      <Card className="hidden md:flex">
        <StepLayout step={2} title={T.UPLOAD_STEP_TITLE} aside={T.FILE_RULES}>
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
            loading={busy}
          />
        </StepLayout>
      </Card>

      <Card className="md:hidden">
        <StepLayout step={2} title={T.UPLOAD_STEP_TITLE}>
          <div
            className={cn(
              "grid justify-items-center gap-3 rounded-lg border-[1.5px] border-dashed border-line-brand bg-brand-subtlest p-4 pt-5 text-center",
              error && "border-line-danger"
            )}
          >
            {USE_ILLUSTRATIONS ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={illustrationSrc("upload")}
                alt=""
                width={64}
                height={64}
                className="mb-1 h-auto w-16 select-none"
              />
            ) : (
              <span
                aria-hidden
                className="mb-1 grid size-14 place-items-center rounded-full bg-white text-icon-brand shadow-card"
              >
                <ImageUp className="size-6" />
              </span>
            )}
            <Button className="w-full" onClick={onOpenCamera} loading={busy}>
              <Camera aria-hidden />
              {T.TAKE_PHOTO}
            </Button>
            <Button
              variant="secondary-gray"
              className="w-full"
              onClick={onBrowse}
              disabled={busy}
            >
              <ImagePlus aria-hidden />
              {T.UPLOAD}
            </Button>
            <p className="m-0 pt-1 type-footnote text-fg-subtlest">
              {T.FILE_RULES}
            </p>
          </div>
          {error && (
            <p role="alert" className="m-0 -mt-2 type-footnote text-fg-danger">
              {error}
            </p>
          )}
        </StepLayout>
      </Card>
    </div>
  )
}

/**
 * Thẻ "Hướng dẫn chụp" (BR-01, FL DIAG-01; bản v4, Figma U2, M2): **thẻ nền Moss**
 * (`<Card tone="inverse">`, khối hướng dẫn, DS4-05) cao hết cột phải từ 1024. Tiêu đề
 * `type-section` trắng, mô tả `text-fg-inverse-subtle`; mỗi mục là khối lồng kính tối (trắng 6%,
 * viền trắng 10%, bo 20) gồm icon 20 Moss trong ô tròn Sprout 40, tên `type-title` và mô tả
 * `type-body-sm`; các mục cách nhau 8. 768–1023 xếp hai cột. Mô tả từng mục hiện là chữ tạm (C6).
 */
export function CaptureGuide({ className }: { className?: string }) {
  const T = useText(DIAGNOSIS_TEXT)
  const guide = useText(CAPTURE_GUIDE)
  return (
    <Card tone="inverse" className={cn("gap-6", className)}>
      <div className="grid gap-1">
        <h2 className="m-0 type-section text-fg-inverse">{T.GUIDE_TITLE}</h2>
        <p className="m-0 type-body-sm text-fg-inverse-subtle">
          {T.GUIDE_HINT}
        </p>
      </div>
      <ul className="m-0 grid list-none gap-2 p-0 md:max-lg:grid-cols-2">
        {guide.map((item, i) => {
          const Icon = GUIDE_ICONS[i]
          return (
            <li
              key={item.title}
              className="flex items-start gap-3.5 rounded-lg border border-white/10 bg-white/6 p-4"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-highlight text-fg-on-accent">
                <Icon aria-hidden className="size-5" />
              </span>
              <div className="grid min-w-0 gap-0.5">
                <h3 className="m-0 type-title text-fg-inverse">{item.title}</h3>
                <p className="m-0 type-body-sm text-fg-inverse-subtle">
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
