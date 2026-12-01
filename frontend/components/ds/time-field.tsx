"use client"

import * as React from "react"
import { Clock } from "lucide-react"

import { FIELD_CONTROL_CLASS, FIELD_SIZE_CLASS } from "@/components/ui/input"
import { cn } from "@/lib/utils"

import { IconButton } from "./icon-button"
import { UI_TEXT, useText } from "@/lib/i18n"

const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/

/** 4 chữ số `hhmm` → `HH:mm` nếu là giờ có thật, ngược lại `null`. */
function digitsToTime(digits: string): string | null {
  if (!/^\d{4}$/.test(digits)) return null
  const value = `${digits.slice(0, 2)}:${digits.slice(2)}`
  return TIME_RE.test(value) ? value : null
}

/** Giữ tối đa 4 chữ số và chèn ":" sau giờ: `073` → `07:3`. */
function formatDigits(digits: string): string {
  return digits.length <= 2
    ? digits
    : `${digits.slice(0, 2)}:${digits.slice(2)}`
}

/**
 * Ô giờ (DS 7.2, DS2-32; cùng cách với `DateField` của DS2-28): ô `input type="time"` gốc hiện
 * theo ngôn ngữ trình duyệt (có máy hiện 12 giờ AM/PM), nên dùng ô chữ có mặt nạ `hh:mm` 24 giờ
 * ở cả hai ngôn ngữ. Không thêm thư viện.
 * - Chỉ nhận chữ số, tự chèn `:`. Gõ đủ và là giờ có thật (00:00–23:59) thì phát `HH:mm`; xoá
 *   hết thì phát `""`. Gõ đủ mà sai, hoặc rời ô khi chưa gõ đủ: phát `""`, viền lỗi và câu
 *   "Giờ không hợp lệ" dưới ô (tắt bằng `errorText={null}`).
 * - Nút `Clock` cuối ô (có tooltip) và phím Alt + ↓ mở bảng chọn giờ của trình duyệt qua
 *   `showPicker()` của một `input type="time"` ẩn đặt dưới nút.
 * - Giá trị ra ngoài luôn là `HH:mm` hoặc `""`.
 */
export function TimeField({
  id,
  value,
  onValueChange,
  size = "md",
  invalid = false,
  disabled = false,
  errorText,
  className,
  "aria-describedby": describedBy,
}: {
  id?: string
  /** `HH:mm` hoặc `""`. */
  value: string
  onValueChange: (value: string) => void
  /** `md`: 40 trên mobile, 32 từ 768; `lg`: 40 (DS 7.2). */
  size?: keyof typeof FIELD_SIZE_CLASS
  /** Lỗi do trang báo: chỉ viền đỏ. */
  invalid?: boolean
  disabled?: boolean
  /** Câu lỗi khi giờ gõ tay không hợp lệ; `null` để trang tự hiện. */
  errorText?: string | null
  className?: string
  "aria-describedby"?: string
}) {
  const ui = useText(UI_TEXT)
  const errorMessage = errorText === undefined ? ui.TIME.INVALID : errorText
  const autoId = React.useId()
  const inputId = id ?? autoId
  const errorId = `${inputId}-error`
  const pickerRef = React.useRef<HTMLInputElement>(null)
  const [text, setText] = React.useState(() =>
    TIME_RE.test(value) ? value : ""
  )
  const [textInvalid, setTextInvalid] = React.useState(false)
  const lastEmitted = React.useRef(value)

  React.useEffect(() => {
    if (value === lastEmitted.current) return
    lastEmitted.current = value
    setText(TIME_RE.test(value) ? value : "")
    setTextInvalid(false)
  }, [value])

  const emit = (next: string) => {
    lastEmitted.current = next
    if (next !== value) onValueChange(next)
  }

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const digits = event.target.value.replace(/\D/g, "").slice(0, 4)
    setText(formatDigits(digits))
    if (digits.length === 0) {
      setTextInvalid(false)
      emit("")
    } else if (digits.length === 4) {
      const time = digitsToTime(digits)
      setTextInvalid(time === null)
      emit(time ?? "")
    } else {
      setTextInvalid(false)
    }
  }

  const handleBlur = () => {
    const digits = text.replace(/\D/g, "")
    if (digits.length > 0 && digits.length < 4) {
      setTextInvalid(true)
      emit("")
    }
  }

  const openPicker = () => {
    const picker = pickerRef.current
    if (!picker || disabled) return
    try {
      picker.showPicker()
    } catch {
      picker.focus()
      picker.click()
    }
  }

  const showError = textInvalid && errorMessage !== null
  const describedByIds =
    [describedBy, showError ? errorId : null].filter(Boolean).join(" ") ||
    undefined

  return (
    <div data-slot="time-field" className={cn("grid min-w-0 gap-1", className)}>
      <div className="relative min-w-0">
        <input
          id={inputId}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder={ui.TIME.PLACEHOLDER}
          maxLength={5}
          value={text}
          onChange={handleChange}
          onBlur={handleBlur}
          onKeyDown={(event) => {
            if (event.altKey && event.key === "ArrowDown") {
              event.preventDefault()
              openPicker()
            }
          }}
          disabled={disabled}
          aria-invalid={invalid || textInvalid || undefined}
          aria-describedby={describedByIds}
          className={cn(
            FIELD_CONTROL_CLASS,
            FIELD_SIZE_CLASS[size],
            "pr-10 tabular-nums"
          )}
        />
        <div className="absolute top-1/2 right-1 -translate-y-1/2">
          <IconButton
            label={ui.TIME.PICK}
            size="icon-sm"
            variant="text"
            onClick={openPicker}
            disabled={disabled}
            className={cn(size === "lg" && "size-8 [&_svg]:size-5")}
          >
            <Clock aria-hidden />
          </IconButton>
          {/* Ô giờ gốc ẩn, chỉ để mở bảng chọn giờ của trình duyệt; đặt dưới nút. */}
          <input
            ref={pickerRef}
            type="time"
            tabIndex={-1}
            aria-hidden
            value={TIME_RE.test(value) ? value : ""}
            disabled={disabled}
            onChange={(event) => {
              const next = event.target.value.slice(0, 5)
              if (!TIME_RE.test(next)) return
              setText(next)
              setTextInvalid(false)
              emit(next)
            }}
            className="pointer-events-none absolute right-0 bottom-0 size-px opacity-0"
          />
        </div>
      </div>
      {showError && (
        <p id={errorId} className="m-0 type-footnote text-fg-danger">
          {errorMessage}
        </p>
      )}
    </div>
  )
}
