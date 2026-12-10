"use client"

import * as React from "react"
import { Upload, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { DIAGNOSIS_TEXT } from "@/lib/diagnosis/text"
import { device, IMAGE_RULES, validateImageFile } from "@/lib/device"
import { cn } from "@/lib/utils"

import { IconButton } from "./icon-button"
import { useText } from "@/lib/i18n"

interface ImagePickerProps {
  label: string
  /** Ảnh mới đã chọn (đã nén), hoặc null. */
  value: Blob | null
  onChange: (image: Blob | null) => void
  /** Ảnh đang có trên máy chủ (khi sửa), hiện khi chưa chọn ảnh mới. */
  currentUrl?: string | null
  /** Nhãn của nút bỏ ảnh mới chọn (chỉ cho trình đọc màn hình). */
  removeLabel: string
  disabled?: boolean
  className?: string
}

/**
 * Chọn một ảnh JPG/PNG ≤ 10 MB (design_system/screens/my_plants.md `ImagePicker`; v3 Figma U5b,
 * M5b): nhãn cùng kiểu nhãn trường (DS 7.2), ảnh xem trước 96 bo 16 có nút bỏ ảnh ở góc, bên phải
 * là nút Tertiary Gray "Tải ảnh lên" và dòng quy định tệp (không còn khung nét đứt). Ảnh được nén
 * trước khi gửi (TD-17). Sai định dạng thì báo câu BR-04.
 */
export function ImagePicker({
  label,
  value,
  onChange,
  currentUrl,
  removeLabel,
  disabled = false,
  className,
}: ImagePickerProps) {
  const T = useText(DIAGNOSIS_TEXT)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const labelId = React.useId()
  const errorId = React.useId()
  const [error, setError] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState(false)
  const previewUrl = React.useMemo(
    () => (value ? URL.createObjectURL(value) : null),
    [value]
  )
  React.useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    },
    [previewUrl]
  )
  const shown = previewUrl ?? currentUrl ?? null

  async function handleFile(file: File) {
    const invalid = validateImageFile(file)
    if (invalid) {
      setError(invalid)
      return
    }
    setBusy(true)
    setError(null)
    try {
      onChange(await device.images.compress(file))
    } catch {
      setError(IMAGE_RULES.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className={cn("grid min-w-0 gap-1.5", className)}>
      <span
        id={labelId}
        className="type-footnote font-semibold text-fg-control"
      >
        {label}
      </span>
      <div className="flex items-center gap-4">
        {shown && (
          <div className="relative size-24 shrink-0 overflow-hidden rounded-md bg-skeleton">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={shown} alt="" className="size-full object-cover" />
            {value && (
              <IconButton
                label={removeLabel}
                variant="tertiary-gray"
                size="icon-sm"
                className="absolute top-1 right-1"
                onClick={() => onChange(null)}
                disabled={disabled}
              >
                <X aria-hidden />
              </IconButton>
            )}
          </div>
        )}
        <div className="grid min-w-0 flex-1 justify-items-start gap-2">
          <Button
            type="button"
            variant="tertiary-gray"
            disabled={disabled || busy}
            aria-describedby={error ? `${labelId} ${errorId}` : labelId}
            onClick={() => inputRef.current?.click()}
          >
            <Upload aria-hidden />
            {T.UPLOAD}
          </Button>
          <p className="m-0 type-footnote text-fg-subtlest">{T.FILE_RULES}</p>
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_RULES.types.join(",")}
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ""
          if (file) void handleFile(file)
        }}
      />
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
