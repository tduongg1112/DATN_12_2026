"use client"

import * as React from "react"
import { Search, X } from "lucide-react"

import { FIELD_CONTROL_CLASS, FIELD_SIZE_CLASS } from "@/components/ui/input"
import { cn } from "@/lib/utils"

import { IconButton } from "./icon-button"

interface SearchFieldProps {
  value: string
  onChange: (value: string) => void
  /** Tên của ô cho trình đọc màn hình, cũng là chữ gợi ý trong ô. */
  label: string
  /** `aria-label` của nút xoá. */
  clearLabel: string
  maxLength?: number
  id?: string
  name?: string
  className?: string
}

/**
 * Ô tìm kiếm (DS 7.2): icon `Search` 16 ở đầu, nút xoá `X` hiện khi có chữ. Trong toolbar
 * rộng 320 (mobile: rộng hết) do nơi dùng đặt qua `className`. Nơi dùng chờ 300 ms sau phím
 * cuối mới tìm. Ô đứng riêng nên dùng `aria-label` thay nhãn hiện.
 */
export function SearchField({
  value,
  onChange,
  label,
  clearLabel,
  maxLength,
  id,
  name,
  className,
}: SearchFieldProps) {
  const autoId = React.useId()
  const inputId = id ?? autoId
  return (
    <div className={cn("relative w-full md:w-80", className)}>
      <Search
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-icon-subtle"
      />
      <input
        id={inputId}
        name={name ?? inputId}
        type="search"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        aria-label={label}
        placeholder={label}
        maxLength={maxLength}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          FIELD_CONTROL_CLASS,
          FIELD_SIZE_CLASS.md,
          "pr-10 pl-9 [&::-webkit-search-cancel-button]:appearance-none"
        )}
      />
      {value && (
        <IconButton
          label={clearLabel}
          size="icon-sm"
          className="absolute top-1/2 right-2 -translate-y-1/2"
          onClick={() => onChange("")}
        >
          <X aria-hidden />
        </IconButton>
      )}
    </div>
  )
}
