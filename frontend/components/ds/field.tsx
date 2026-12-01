"use client"

import * as React from "react"
import { Eye, EyeOff } from "lucide-react"

import {
  Field,
  FieldCounter,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { FIELD_CONTROL_CLASS, FIELD_SIZE_CLASS } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

import { Alert } from "./alert"
import { DateField } from "./date-field"
import { TimeField } from "./time-field"
import { IconButton } from "./icon-button"
import { UI_TEXT, useText } from "@/lib/i18n"

interface TextFieldProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "id" | "size"
> {
  id: string
  label: string
  /** Lỗi hiển thị ngay dưới ô (C4 UC01 6b2). Có lỗi thì thay dòng gợi ý. */
  error?: string
  /** Dòng gợi ý dưới ô khi không có lỗi. */
  help?: string
  /** Phần tử đặt ở cuối ô (vd nút hiện mật khẩu). */
  trailing?: React.ReactNode
  /** `lg`: luôn cao 40 (biểu mẫu đăng nhập, DS 7.2). Mặc định 40 trên mobile, 32 từ 768. */
  size?: keyof typeof FIELD_SIZE_CLASS
}

/**
 * Ô nhập có nhãn (DS 7.2): nhãn trên ô, cách 4; dòng gợi ý hoặc lỗi dưới ô, cách 4.
 * Có `aria-invalid`, `aria-describedby` cho trình đọc màn hình. Giữ API cũ để nơi dùng chạy
 * tiếp; bên trong dùng `ui/field` và lớp ô nhập của `ui/input`.
 */
export function TextField({
  id,
  label,
  error,
  help,
  trailing,
  size = "md",
  required,
  className,
  ...input
}: TextFieldProps) {
  const message = error ?? help
  const helpId = message ? `${id}-help` : undefined
  return (
    <Field invalid={Boolean(error)} className={className}>
      <FieldLabel htmlFor={id} required={required}>
        {label}
      </FieldLabel>
      <div className="relative">
        <input
          id={id}
          required={required}
          className={cn(
            FIELD_CONTROL_CLASS,
            FIELD_SIZE_CLASS[size],
            trailing && "pr-11"
          )}
          aria-invalid={error ? true : undefined}
          aria-describedby={helpId}
          {...input}
        />
        {trailing && (
          <span className="absolute top-1/2 right-1 flex -translate-y-1/2">
            {trailing}
          </span>
        )}
      </div>
      {error ? (
        <FieldError id={helpId}>{error}</FieldError>
      ) : (
        help && <FieldDescription id={helpId}>{help}</FieldDescription>
      )}
    </Field>
  )
}

/**
 * Ô ngày có nhãn cho biểu mẫu (DS 7.2 bản 2.1, DS2-28): như `TextField` (nhãn trên ô, lỗi hoặc
 * gợi ý dưới ô) nhưng ô là `DateField` dạng `dd/mm/yyyy` có nút lịch. Giá trị vào ra vẫn là
 * `yyyy-MM-dd` hoặc `""`. Ô tự báo "Ngày không hợp lệ" khi gõ sai; lỗi của biểu mẫu (vd ngày
 * sau hôm nay) truyền qua `error`.
 */
export function DateTextField({
  id,
  label,
  value,
  onValueChange,
  min,
  max,
  error,
  help,
  required,
  className,
}: {
  id: string
  label: string
  value: string
  onValueChange: (value: string) => void
  min?: string
  max?: string
  error?: string
  help?: string
  required?: boolean
  className?: string
}) {
  const message = error ?? help
  const helpId = message ? `${id}-help` : undefined
  return (
    <Field invalid={Boolean(error)} className={className}>
      <FieldLabel htmlFor={id} required={required}>
        {label}
      </FieldLabel>
      <DateField
        id={id}
        value={value}
        onValueChange={onValueChange}
        min={min}
        max={max}
        invalid={Boolean(error)}
        aria-describedby={helpId}
      />
      {error ? (
        <FieldError id={helpId}>{error}</FieldError>
      ) : (
        help && <FieldDescription id={helpId}>{help}</FieldDescription>
      )}
    </Field>
  )
}

/**
 * Ô giờ có nhãn cho biểu mẫu (DS 7.2, DS2-32): như `DateTextField` nhưng ô là `TimeField` dạng
 * `hh:mm` 24 giờ có nút đồng hồ. Giá trị vào ra là `HH:mm` hoặc `""`.
 */
export function TimeTextField({
  id,
  label,
  value,
  onValueChange,
  error,
  help,
  required,
  className,
}: {
  id: string
  label: string
  value: string
  onValueChange: (value: string) => void
  error?: string
  help?: string
  required?: boolean
  className?: string
}) {
  const message = error ?? help
  const helpId = message ? `${id}-help` : undefined
  return (
    <Field invalid={Boolean(error)} className={className}>
      <FieldLabel htmlFor={id} required={required}>
        {label}
      </FieldLabel>
      <TimeField
        id={id}
        value={value}
        onValueChange={onValueChange}
        invalid={Boolean(error)}
        aria-describedby={helpId}
      />
      {error ? (
        <FieldError id={helpId}>{error}</FieldError>
      ) : (
        help && <FieldDescription id={helpId}>{help}</FieldDescription>
      )}
    </Field>
  )
}

interface TextareaFieldProps extends Omit<
  React.TextareaHTMLAttributes<HTMLTextAreaElement>,
  "id" | "value"
> {
  id: string
  label: string
  value: string
  /** Lỗi hiển thị ngay dưới ô. Có lỗi thì thay dòng gợi ý. */
  error?: string
  /** Dòng gợi ý dưới ô khi không có lỗi. */
  help?: string
}

/**
 * Ô nhập nhiều dòng có nhãn (DS 7.2): nhãn trên ô, cách 4; dưới ô là dòng gợi ý hoặc lỗi
 * bên trái và bộ đếm ký tự `type-footnote` ở góc phải khi có `maxLength`.
 */
export function TextareaField({
  id,
  label,
  value,
  error,
  help,
  required,
  maxLength,
  className,
  ...textarea
}: TextareaFieldProps) {
  const message = error ?? help
  const helpId = message ? `${id}-help` : undefined
  return (
    <Field invalid={Boolean(error)} className={className}>
      <FieldLabel htmlFor={id} required={required}>
        {label}
      </FieldLabel>
      <Textarea
        id={id}
        value={value}
        required={required}
        maxLength={maxLength}
        aria-invalid={error ? true : undefined}
        aria-describedby={helpId}
        {...textarea}
      />
      {(message || maxLength !== undefined) && (
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            {error ? (
              <FieldError id={helpId}>{error}</FieldError>
            ) : (
              help && <FieldDescription id={helpId}>{help}</FieldDescription>
            )}
          </div>
          {maxLength !== undefined && (
            <FieldCounter value={value.length} max={maxLength} />
          )}
        </div>
      )}
    </Field>
  )
}

/** Ô mật khẩu có nút `Eye` / `EyeOff` ở cuối ô, có `aria-label` (DS 7.2). */
export function PasswordField(
  props: Omit<TextFieldProps, "type" | "trailing">
) {
  const ui = useText(UI_TEXT)
  const [visible, setVisible] = React.useState(false)
  const Icon = visible ? EyeOff : Eye
  return (
    <TextField
      {...props}
      type={visible ? "text" : "password"}
      trailing={
        <IconButton
          label={visible ? ui.HIDE_PASSWORD : ui.SHOW_PASSWORD}
          size="icon"
          aria-pressed={visible}
          onClick={() => setVisible((v) => !v)}
        >
          <Icon aria-hidden />
        </IconButton>
      }
    />
  )
}

/**
 * Lỗi chung của form (không gắn với trường nào), vd sai email hoặc mật khẩu (BR-07):
 * alert `danger` gọn (DS 7.12).
 */
export function FormError({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <Alert tone="danger" role="alert" compact>
      {message}
    </Alert>
  )
}
