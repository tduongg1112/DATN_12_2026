"use client"

import * as React from "react"
import { ArrowLeft, ArrowRight, Upload, X } from "lucide-react"

import { CoverImage } from "@/components/ds/cover-image"
import { IconButton } from "@/components/ds/icon-button"
import { Tag } from "@/components/ds/status-tag"
import { Button } from "@/components/ui/button"
import { FIELD_CONTROL_CLASS, FIELD_SIZE_CLASS } from "@/components/ui/input"
import { CATALOG_TEXT, LIMITS, MAX_DISEASE_IMAGES } from "@/lib/catalog/text"
import { checkImageFile, device, IMAGE_RULES } from "@/lib/device"
import { DIAGNOSIS_TEXT } from "@/lib/diagnosis/text"
import { useText } from "@/lib/i18n"
import type { GalleryImage } from "@/lib/types/catalog"
import { cn } from "@/lib/utils"

interface ImageGalleryProps {
  images: GalleryImage[]
  onChange: (images: GalleryImage[]) => void
  /** Lỗi từ API của trường `images` hoặc chú thích. */
  error?: string
  disabled?: boolean
}

let keySeed = 0
const nextKey = () => `new-${++keySeed}`

/**
 * "Ảnh minh hoạ" của form bệnh (design_system/screens/catalog.md S2; ERD-doc 4.4; v4 Figma D4):
 * lưới ô 4:3 (2 cột dưới 768, 3 cột 768 – 1023, 1 cột từ 1024 vì thẻ nằm ở cột phải hẹp của
 * form), ảnh đầu là ảnh bìa (tag trung tính, DS 7.8), chú thích, đổi thứ tự bằng nút (dùng được
 * bằng bàn phím), bỏ ảnh. Từ 1024 nút đổi thứ tự kẹp hai bên ô chú thích [←][ô][→] như D4; dưới
 * 1024 hai nút nằm dưới ô. Ô cuối là vùng tải DS 7.17 bản gọn. Ảnh được nén trước khi gửi
 * (TD-17). Tối đa 10 ảnh (OQ-60).
 */
export function ImageGallery({
  images,
  onChange,
  error,
  disabled = false,
}: ImageGalleryProps) {
  const T = useText(CATALOG_TEXT)
  const D = useText(DIAGNOSIS_TEXT)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const errorId = React.useId()
  const [fileError, setFileError] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState(false)
  const full = images.length >= MAX_DISEASE_IMAGES

  async function addFiles(files: File[]) {
    const room = MAX_DISEASE_IMAGES - images.length
    const accepted: GalleryImage[] = []
    let problem: string | null = files.length > room ? T.MAX_IMAGES : null
    setBusy(true)
    for (const file of files.slice(0, Math.max(room, 0))) {
      const check = await checkImageFile(file)
      if (!check.ok) {
        problem = check.message
        continue
      }
      try {
        const blob = await device.images.compress(check.image)
        accepted.push({
          key: nextKey(),
          kind: "new",
          blob,
          url: URL.createObjectURL(blob),
          caption: "",
        })
      } catch {
        problem = IMAGE_RULES.message
      }
    }
    setBusy(false)
    setFileError(problem)
    if (accepted.length > 0) onChange([...images, ...accepted])
  }

  function move(index: number, delta: -1 | 1) {
    const next = [...images]
    const [item] = next.splice(index, 1)
    next.splice(index + delta, 0, item)
    onChange(next)
  }

  function remove(index: number) {
    const item = images[index]
    if (item.kind === "new") URL.revokeObjectURL(item.url)
    onChange(images.filter((_, i) => i !== index))
    setFileError(null)
  }

  function setCaption(index: number, caption: string) {
    onChange(images.map((img, i) => (i === index ? { ...img, caption } : img)))
  }

  const message = error ?? fileError

  return (
    <div className="grid gap-3">
      <ul className="m-0 grid list-none grid-cols-2 gap-4 p-0 md:grid-cols-3 lg:grid-cols-1 lg:gap-5">
        {images.map((image, i) => (
          <li
            key={image.key}
            className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] content-start gap-2"
          >
            <CoverImage
              src={image.url}
              alt={image.caption || T.IMAGE_N(i + 1)}
              iconSize={24}
              className="col-span-3 aspect-4/3 rounded-md"
            >
              {i === 0 && (
                <Tag className="absolute top-3 left-3">{T.COVER}</Tag>
              )}
              <IconButton
                label={T.REMOVE_IMAGE_N(i + 1)}
                variant="secondary-gray"
                size="icon-sm"
                className="absolute top-2 right-2 max-md:size-10"
                disabled={disabled}
                onClick={() => remove(i)}
              >
                <X aria-hidden />
              </IconButton>
            </CoverImage>
            <input
              type="text"
              aria-label={T.CAPTION_N(i + 1)}
              placeholder={T.CAPTION}
              maxLength={LIMITS.caption}
              value={image.caption}
              disabled={disabled}
              onChange={(e) => setCaption(i, e.target.value)}
              className={cn(
                FIELD_CONTROL_CLASS,
                FIELD_SIZE_CLASS.md,
                "col-span-3 lg:col-span-1 lg:col-start-2 lg:row-start-2"
              )}
            />
            {/* Từ 1024 `contents`: hai nút thành ô lưới hai bên ô chú thích. */}
            <div className="col-span-3 flex justify-between gap-2 lg:contents">
              <IconButton
                label={T.MOVE_EARLIER(i + 1)}
                variant="tertiary-gray"
                className="lg:col-start-1 lg:row-start-2"
                disabled={disabled || i === 0}
                onClick={() => move(i, -1)}
              >
                <ArrowLeft aria-hidden />
              </IconButton>
              <IconButton
                label={T.MOVE_LATER(i + 1)}
                variant="tertiary-gray"
                className="lg:col-start-3 lg:row-start-2"
                disabled={disabled || i === images.length - 1}
                onClick={() => move(i, 1)}
              >
                <ArrowRight aria-hidden />
              </IconButton>
            </div>
          </li>
        ))}
        {!full && (
          <li className="min-w-0">
            {/*
             * Vùng tải DS 7.17 bản gọn (D4): cả ô bấm được, nút là phần tử nhận focus. Ô bo 16
             * như ảnh; `data-on="canvas"` cho nút Secondary Gray nền trắng trên nền chìm của ô.
             * Nút giữ cỡ S ở mọi bề rộng, không nâng lên L dưới 768: cả ô đã là vùng chạm, và ô
             * rộng khoảng 131 – 146 ở 360 – 390 không chứa nổi nút L; lề ngang dưới 768 còn 6 để
             * "Upload photo" vừa ở 360 (tràn khỏi ô từ khi đổi font, DS3-13).
             */}
            <div
              data-on="canvas"
              className={cn(
                "grid aspect-4/3 cursor-pointer content-center justify-items-center gap-2 rounded-md border-[1.5px] border-dashed bg-surface-subtle px-1.5 py-4 text-center md:px-4",
                message ? "border-line-danger" : "border-line",
                (disabled || busy) && "pointer-events-none"
              )}
              onClick={() => {
                if (!disabled && !busy) inputRef.current?.click()
              }}
            >
              <Upload aria-hidden className="size-6 text-icon-subtle" />
              <Button
                type="button"
                variant="secondary-gray"
                size="sm"
                loading={busy}
                disabled={disabled}
                aria-describedby={message ? errorId : undefined}
              >
                {D.UPLOAD}
              </Button>
              <p className="m-0 type-footnote text-fg-subtlest">
                {D.FILE_RULES}
              </p>
            </div>
          </li>
        )}
      </ul>
      {full && (
        <p className="m-0 type-footnote text-fg-subtlest">{T.MAX_IMAGES}</p>
      )}
      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_RULES.accept}
        multiple
        hidden
        onChange={(e) => {
          const files = Array.from(e.target.files ?? [])
          e.target.value = ""
          if (files.length > 0) void addFiles(files)
        }}
      />
      {message && (
        <p
          id={errorId}
          role="alert"
          className="m-0 type-footnote text-fg-danger"
        >
          {message}
        </p>
      )}
    </div>
  )
}
