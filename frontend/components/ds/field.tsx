"use client"

import * as React from "react"
import { Eye, EyeOff } from "lucide-react"

import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { FIELD_CONTROL_CLASS, FIELD_SIZE_CLASS } from "@/components/ui/input"
import { cn } from "@/lib/utils"

import { Alert } from "./alert"
import { IconButton } from "./icon-button"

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
          className={cn(FIELD_CONTROL_CLASS, FIELD_SIZE_CLASS[size], trailing && "pr-11")}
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

/** Ô mật khẩu có nút `Eye` / `EyeOff` ở cuối ô, có `aria-label` (DS 7.2). */
export function PasswordField(
  props: Omit<TextFieldProps, "type" | "trailing">
) {
  const [visible, setVisible] = React.useState(false)
  const Icon = visible ? EyeOff : Eye
  return (
    <TextField
      {...props}
      type={visible ? "text" : "password"}
      trailing={
        <IconButton
          label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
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
