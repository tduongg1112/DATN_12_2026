"use client"

import * as React from "react"
import { Calendar } from "lucide-react"

import { FIELD_CONTROL_CLASS, FIELD_SIZE_CLASS } from "@/components/ui/input"
import { cn } from "@/lib/utils"

import { IconButton } from "./icon-button"
import { UI_TEXT, useText } from "@/lib/i18n"

const ISO_RE = /^(\d{4})-(\d{2})-(\d{2})$/

/** `yyyy-MM-dd` → `dd/mm/yyyy`; chuỗi rỗng hoặc sai dạng trả về "". */
export function isoToDisplay(iso: string): string {
  const m = ISO_RE.exec(iso)
  return m ? `${m[3]}/${m[2]}/${m[1]}` : ""
}

/** 8 chữ số `ddmmyyyy` → `yyyy-MM-dd` nếu là ngày có thật, ngược lại `null`. */
function digitsToIso(digits: string): string | null {
  if (!/^\d{8}$/.test(digits)) return null
  const d = Number(digits.slice(0, 2))
  const m = Number(digits.slice(2, 4))
  const y = Number(digits.slice(4, 8))
  if (y < 1000 || m < 1 || m > 12 || d < 1) return null
  // Ngày cuối tháng theo lịch thật (tính cả năm nhuận).
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate()
  if (d > last) return null
  return `${digits.slice(4, 8)}-${digits.slice(2, 4)}-${digits.slice(0, 2)}`
}

/** Giữ tối đa 8 chữ số và chèn "/" sau ngày, sau tháng: `1203` → `12/03`. */
function formatDigits(digits: string): string {
  if (digits.length <= 2) return digits
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`
}

/**
 * Ô ngày (DS 7.2 bản 2.1, DS2-28): thay `input type="date"` hiện trực tiếp, vì ô gốc định dạng
 * theo ngôn ngữ trình duyệt (vd `mm/dd/yyyy`), trái DS 9.2. Không thêm thư viện.
 * - Ô chữ có mặt nạ `dd/mm/yyyy`: chỉ nhận chữ số, tự chèn `/`. Gõ đủ và là ngày có thật thì
 *   phát `yyyy-MM-dd`; xoá hết thì phát `""`. Gõ đủ mà ngày không có thật, hoặc rời ô khi chưa
 *   gõ đủ: phát `""`, viền lỗi và câu "Ngày không hợp lệ" dưới ô (tắt bằng `errorText={null}`
 *   khi trang tự báo lỗi ở chỗ khác).
 * - Nút `Calendar` cuối ô (có tooltip) và phím Alt + ↓ mở lịch của trình duyệt qua
 *   `showPicker()` của một `input type="date"` ẩn đặt dưới nút.
 * - `min`, `max` chỉ giới hạn lịch, như ô gốc: ngày gõ tay ngoài khoảng vẫn được phát ra để
 *   trang tự kiểm (giữ hành vi hiện có của các bộ lọc ngày).
 * - Giá trị ra ngoài luôn là `yyyy-MM-dd` hoặc `""`, như ô gốc (API không đổi). Trang đổi
 *   `value` sang giá trị khác giá trị ô vừa phát (vd chuẩn hoá về hôm nay) thì ô hiện theo.
 */
export function DateField({
  id,
  value,
  onValueChange,
  min,
  max,
  size = "md",
  invalid = false,
  disabled = false,
  readOnly = false,
  errorText,
  className,
  "aria-describedby": describedBy,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  name,
  onBlur,
}: {
  id?: string
  /** `yyyy-MM-dd` hoặc `""`. */
  value: string
  onValueChange: (value: string) => void
  min?: string
  max?: string
  /** `md`: 40 trên mobile, 32 từ 768; `lg`: 40 (DS 7.2). */
  size?: keyof typeof FIELD_SIZE_CLASS
  /** Lỗi do trang báo (vd ngày bắt đầu sau ngày kết thúc): chỉ viền đỏ. */
  invalid?: boolean
  disabled?: boolean
  readOnly?: boolean
  /** Câu lỗi khi ngày gõ tay không hợp lệ; `null` để trang tự hiện. */
  errorText?: string | null
  className?: string
  "aria-describedby"?: string
  "aria-label"?: string
  "aria-labelledby"?: string
  name?: string
  onBlur?: React.FocusEventHandler<HTMLInputElement>
}) {
  const ui = useText(UI_TEXT)
  // Không truyền `errorText` thì dùng câu mặc định; `null` thì tắt dòng lỗi.
  const errorMessage = errorText === undefined ? ui.DATE.INVALID : errorText
  const autoId = React.useId()
  const inputId = id ?? autoId
  const errorId = `${inputId}-error`
  const pickerRef = React.useRef<HTMLInputElement>(null)
  const [text, setText] = React.useState(() => isoToDisplay(value))
  const [textInvalid, setTextInvalid] = React.useState(false)
  // Giá trị ô vừa phát ra: trang đổi `value` sang giá trị khác thì ô hiện theo trang.
  const lastEmitted = React.useRef(value)

  React.useEffect(() => {
    if (value === lastEmitted.current) return
    lastEmitted.current = value
    setText(isoToDisplay(value))
    setTextInvalid(false)
  }, [value])

  const emit = (next: string) => {
    lastEmitted.current = next
    if (next !== value) onValueChange(next)
  }

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const digits = event.target.value.replace(/\D/g, "").slice(0, 8)
    setText(formatDigits(digits))
    if (digits.length === 0) {
      setTextInvalid(false)
      emit("")
    } else if (digits.length === 8) {
      const iso = digitsToIso(digits)
      setTextInvalid(iso === null)
      emit(iso ?? "")
    } else {
      // Đang gõ dở: chưa phát, chưa báo lỗi (báo khi rời ô).
      setTextInvalid(false)
    }
  }

  const handleBlur = (event: React.FocusEvent<HTMLInputElement>) => {
    const digits = text.replace(/\D/g, "")
    if (digits.length > 0 && digits.length < 8) {
      setTextInvalid(true)
      emit("")
    }
    onBlur?.(event)
  }

  const openPicker = () => {
    const picker = pickerRef.current
    if (!picker || disabled || readOnly) return
    try {
      picker.showPicker()
    } catch {
      // Trình duyệt chưa có `showPicker()` hoặc chặn: thử mở bằng cách bấm vào ô ẩn.
      picker.focus()
      picker.click()
    }
  }

  const showError = textInvalid && errorMessage !== null
  const describedByIds =
    [describedBy, showError ? errorId : null].filter(Boolean).join(" ") ||
    undefined

  return (
    <div data-slot="date-field" className={cn("grid min-w-0 gap-1", className)}>
      <div className="relative min-w-0">
        <input
          id={inputId}
          name={name}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder={ui.DATE.PLACEHOLDER}
          maxLength={10}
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
          readOnly={readOnly}
          aria-invalid={invalid || textInvalid || undefined}
          aria-describedby={describedByIds}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          className={cn(
            FIELD_CONTROL_CLASS,
            FIELD_SIZE_CLASS[size],
            "pr-10 tabular-nums"
          )}
        />
        <div className="absolute top-1/2 right-1 -translate-y-1/2">
          <IconButton
            label={ui.DATE.PICK}
            size="icon-sm"
            variant="text"
            onClick={openPicker}
            disabled={disabled || readOnly}
            className={cn(size === "lg" && "size-8 [&_svg]:size-5")}
          >
            <Calendar aria-hidden />
          </IconButton>
          {/* Ô ngày gốc ẩn, chỉ để mở lịch của trình duyệt; đặt dưới nút để lịch hiện đúng chỗ. */}
          <input
            ref={pickerRef}
            id={`${inputId}-picker`}
            name={name ? `${name}-picker` : `${inputId}-picker`}
            type="date"
            tabIndex={-1}
            aria-hidden
            value={ISO_RE.test(value) ? value : ""}
            min={min}
            max={max}
            disabled={disabled || readOnly}
            onChange={(event) => {
              const next = event.target.value
              setText(isoToDisplay(next))
              setTextInvalid(false)
              emit(next)
            }}
            className="pointer-events-none absolute right-0 bottom-0 size-px opacity-0"
          />
        </div>
      </div>
      {showError && (
        <p
          id={errorId}
          aria-live="polite"
          className="m-0 type-footnote text-fg-danger"
        >
          {errorMessage}
        </p>
      )}
    </div>
  )
}
