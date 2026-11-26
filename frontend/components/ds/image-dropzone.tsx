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
  hint: string
  /** Câu lỗi hiện ngay dưới vùng (vd sai định dạng), đúng câu trong specs. */
  error?: string | null
  disabled?: boolean
  className?: string
}

/**
 * Vùng tải ảnh (DS 7.17): viền nét đứt 1.5px `border-line`, bo 12, nền `surface-subtle`,
 * padding 32, căn giữa. Minh hoạ `upload.png` 80 (DS 5.2; tắt minh hoạ thì icon `ImageUp`
 * 24), dòng chữ, nút Primary M, dòng gợi ý `type-footnote`. Đang kéo ảnh vào: viền `border-line-brand`, nền `bg-brand-subtlest`.
 * Lỗi: viền `border-line-danger`. Bấm vào đâu cũng mở hộp chọn tệp; bàn phím dùng nút.
 */
export function ImageDropzone({
  onBrowse,
  onDropFile,
  title,
  browseLabel,
  hint,
  error,
  disabled = false,
  className,
}: ImageDropzoneProps) {
  const [dragging, setDragging] = React.useState(false)
  const errorId = React.useId()

  return (
    <div className={cn("grid gap-1", className)}>
      <div
        className={cn(
          "grid min-h-80 cursor-pointer content-center justify-items-center gap-2 rounded-xl border-[1.5px] border-dashed border-line bg-surface-subtle p-8 text-center",
          "transition-colors duration-[var(--dur-fast)] ease-standard",
          dragging && "border-line-brand bg-brand-subtlest",
          error && !dragging && "border-line-danger",
          disabled && "pointer-events-none opacity-60"
        )}
        onClick={onBrowse}
        onDragOver={(e) => {
          e.preventDefault()
          if (!dragging) setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          const file = e.dataTransfer.files[0]
          if (file && !disabled) onDropFile(file)
        }}
      >
        {USE_ILLUSTRATIONS ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={illustrationSrc("upload")}
            alt=""
            width={80}
            height={80}
            className="mb-2 h-auto w-20 select-none"
          />
        ) : (
          <ImageUp aria-hidden className="size-6 text-icon-subtle" />
        )}
        <p className="m-0 type-body text-fg">{title}</p>
        <Button
          type="button"
          disabled={disabled}
          aria-describedby={error ? errorId : undefined}
        >
          {browseLabel}
        </Button>
        <p className="m-0 type-footnote text-fg-subtlest">{hint}</p>
      </div>
      {error && (
        <p id={errorId} role="alert" className="m-0 type-footnote text-fg-danger">
          {error}
        </p>
      )}
    </div>
  )
}
