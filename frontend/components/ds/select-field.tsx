"use client"

import * as React from "react"
import { ChevronDown } from "lucide-react"

import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { FIELD_CONTROL_CLASS, FIELD_SIZE_CLASS } from "@/components/ui/input"
import { cn } from "@/lib/utils"

export interface SelectOption {
  value: string
  label: string
}

interface SelectFieldProps {
  id: string
  label: string
  value: string
  options: SelectOption[]
  onChange: (value: string) => void
  error?: string
  help?: string
  disabled?: boolean
  /** Nội dung đặt dưới ô, sau dòng gợi ý (vd nút "Thử lại"). */
  footer?: React.ReactNode
  className?: string
}

/**
 * Ô chọn có nhãn (DS 7.2): ô như input, `ChevronDown` 16 `icon-subtle` bên phải. Dùng thẻ
 * `select` gốc để chọn được bằng bàn phím và bảng chọn của điện thoại. Cần panel dropdown
 * đúng DS 7.4 thì dùng `@/components/ui/select`.
 */
export function SelectField({
  id,
  label,
  value,
  options,
  onChange,
  error,
  help,
  disabled,
  footer,
  className,
}: SelectFieldProps) {
  const message = error ?? help
  const helpId = message ? `${id}-help` : undefined
  return (
    <Field invalid={Boolean(error)} className={className}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <div className="relative">
        <select
          id={id}
          value={value}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={helpId}
          onChange={(e) => onChange(e.target.value)}
          className={cn(
            FIELD_CONTROL_CLASS,
            FIELD_SIZE_CLASS.md,
            "cursor-pointer appearance-none truncate pr-9"
          )}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-icon-subtle"
        />
      </div>
      {error ? (
        <FieldError id={helpId}>{error}</FieldError>
      ) : (
        help && <FieldDescription id={helpId}>{help}</FieldDescription>
      )}
      {footer}
    </Field>
  )
}
