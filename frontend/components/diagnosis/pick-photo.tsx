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
import {
  illustrationSrc,
  USE_ILLUSTRATIONS,
} from "@/components/ds/states/illustrations"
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
 * Nguồn ảnh ở S1 (US-01, US-02; BR-01, BR-04; design_system/screens/diagnosis.md S1; Figma v3
 * U2, M2): card bước 2 "Tải ảnh lá cây". Không khoá khi chưa chọn loại cây (DS2-26 b).
 * - Từ 768: mô tả "JPG, PNG, tối đa 10 MB" dưới tiêu đề, vùng tải ảnh DS 7.17 rộng hết card với
 *   nút Primary L "Tải ảnh lên" và Tertiary Gray L "Chụp ảnh" trong khung.
 * - Dưới 768: không kéo thả, nhưng vẫn là khung nét đứt cùng kiểu; nút chính là "Chụp ảnh"
 *   (DS2-15), nút phụ Tertiary Gray "Tải ảnh lên", cả hai rộng hết; dòng định dạng ở cuối khung.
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

      <Card className="md:hidden">
        <StepLayout step={2} title={T.UPLOAD_STEP_TITLE}>
          <div
            className={cn(
              "grid justify-items-center gap-3 rounded-lg border-[1.5px] border-dashed border-line-focus bg-brand-subtlest p-4 text-center",
              error && "border-line-danger"
            )}
          >
            {USE_ILLUSTRATIONS && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={illustrationSrc("upload")}
                alt=""
                width={64}
                height={64}
                className="h-auto w-16 select-none"
              />
            )}
            <Button
              size="lg"
              className="w-full"
              onClick={onOpenCamera}
              disabled={busy}
            >
              <Camera aria-hidden />
              {T.TAKE_PHOTO}
            </Button>
            <Button
              size="lg"
              variant="tertiary-gray"
              className="w-full"
              onClick={onBrowse}
              disabled={busy}
            >
              <ImagePlus aria-hidden />
              {T.UPLOAD}
            </Button>
            <p className="m-0 type-footnote text-fg-subtlest">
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
 * Card "Hướng dẫn chụp" (BR-01, FL DIAG-01; Figma v3 U2, M2): tiêu đề L2, mô tả, đường chia; mỗi
 * mục là icon 20 `icon` trong ô tròn 40 nền `surface-sunken` (v3; bản 2.1 nền `brand-subtle`),
 * tiêu đề L3 và mô tả `type-body text-fg-subtle`, các mục cách nhau 20. Mô tả từng mục hiện là
 * chữ tạm (C6).
 */
export function CaptureGuide({ className }: { className?: string }) {
  const T = useText(DIAGNOSIS_TEXT)
  const guide = useText(CAPTURE_GUIDE)
  return (
    <Card className={className}>
      {/* `flex-none`: card cao hết cột (Figma U2) thì phần đầu không giãn theo. */}
      <CardHeading className="flex-none">
        <CardTitle level="section">{T.GUIDE_TITLE}</CardTitle>
        <CardDescription>{T.GUIDE_HINT}</CardDescription>
      </CardHeading>
      <ul className="m-0 grid list-none gap-5 border-t border-line-subtlest p-0 pt-4 md:max-lg:grid-cols-2 md:max-lg:gap-x-6">
        {guide.map((item, i) => {
          const Icon = GUIDE_ICONS[i]
          return (
            <li key={item.title} className="flex items-start gap-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent-bold text-fg-on-accent">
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
