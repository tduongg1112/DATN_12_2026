"use client"

import * as React from "react"
import { ImageUp } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { illustrationSrc, USE_ILLUSTRATIONS } from "./states/illustrations"

interface ImageDropzoneProps {
  /** Mở hộp chọn tệp (input file do nơi dùng giữ). */
  onBrowse: () => void
  /** Tệp được kéo thả vào vùng (desktop). */
  onDropFile: (file: File) => void
  title: string
  browseLabel: string
  /** Icon đầu nút "Tải ảnh lên" (tuỳ chọn). */
  browseIcon?: React.ReactNode
  /** Nút thứ hai trong khung (vd "Chụp ảnh"): nút viền cỡ L. */
  secondaryAction?: {
    label: string
    icon?: React.ReactNode
    onClick: () => void
  }
  /** Dòng gợi ý trong khung. Bản 2.1 đặt gợi ý dưới tiêu đề bước, nên thường bỏ trống. */
  hint?: string
  /** Câu lỗi hiện ngay dưới vùng (vd sai định dạng), đúng câu trong specs. */
  error?: string | null
  disabled?: boolean
  loading?: boolean
  className?: string
}

/**
 * Vùng tải ảnh (DS 7.17; theo Figma U2): viền nét đứt 1.5px `border-line-focus`, bo 20 (khối
 * lồng trong card, v3), nền `bg-brand-subtlest`, padding 32, căn giữa. Minh hoạ `upload.png` 80
 * như bản v2 (DS 5.2; Dương chốt 1/12: giữ minh hoạ, không dùng icon trong ô tròn; tắt minh hoạ
 * thì icon `ImageUp` 24), dòng chữ `type-body text-fg-subtle`, rồi nút Primary L và nút thứ hai
 * Tertiary Gray L (trắng có viền, v3) nằm trong khung.
 * Đang kéo ảnh vào: viền `border-line-brand`, nền `bg-brand-subtle`. Lỗi: viền
 * `border-line-danger`. Bấm vào khoảng trống trong khung cũng mở hộp chọn tệp; bàn phím dùng nút.
 */
export function ImageDropzone({
  onBrowse,
  onDropFile,
  title,
  browseLabel,
  browseIcon,
  secondaryAction,
  hint,
  error,
  disabled = false,
  loading = false,
  className,
}: ImageDropzoneProps) {
  const [dragging, setDragging] = React.useState(false)
  const errorId = React.useId()
  const locked = disabled || loading

  return (
    <div className={cn("grid gap-1", className)}>
      <div
        className={cn(
          "grid min-h-80 cursor-pointer content-center justify-items-center gap-3 rounded-lg border-[1.5px] border-dashed border-line-brand bg-white/45 p-8 text-center",
          "transition-colors duration-[var(--dur-fast)] ease-standard",
          dragging && "border-line-brand bg-brand-subtle",
          error && !dragging && "border-line-danger",
          locked && "pointer-events-none opacity-80"
        )}
        onClick={locked ? undefined : onBrowse}
        onDragOver={(e) => {
          e.preventDefault()
          if (!locked && !dragging) setDragging(true)
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setDragging(false)
          }
        }}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          const file = e.dataTransfer.files[0]
          if (file && !locked) onDropFile(file)
        }}
      >
        {USE_ILLUSTRATIONS ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={illustrationSrc("upload")}
            alt=""
            width={80}
            height={80}
            className="mb-1 h-auto w-20 select-none"
          />
        ) : (
          <span
            aria-hidden
            className="mb-1 grid size-18 place-items-center rounded-full bg-brand-subtle text-icon-brand"
          >
            <ImageUp className="size-7.5" />
          </span>
        )}
        <p className="m-0 type-body text-fg-subtle">{title}</p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button
            type="button"
            size="lg"
            disabled={disabled}
            loading={loading}
            aria-describedby={error ? errorId : undefined}
          >
            {browseIcon}
            {browseLabel}
          </Button>
          {secondaryAction && (
            <Button
              type="button"
              size="lg"
              variant="tertiary-gray"
              disabled={locked}
              onClick={(e) => {
                // Không mở hộp chọn tệp của khung.
                e.stopPropagation()
                secondaryAction.onClick()
              }}
            >
              {secondaryAction.icon}
              {secondaryAction.label}
            </Button>
          )}
        </div>
        {hint && <p className="m-0 type-footnote text-fg-subtlest">{hint}</p>}
      </div>
      {error && (
        <p
          id={errorId}
          role="alert"
          className="m-0 type-footnote text-fg-danger"
        >
          {error}
        </p>
      )}
    </div>
  )
}
