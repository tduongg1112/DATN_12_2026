"use client"

import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

interface SwitchFieldProps {
  id: string
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
  help?: string
  disabled?: boolean
  className?: string
}

/**
 * Bật tắt kèm nhãn và dòng gợi ý. Dùng `ui/switch` (DS 7.3: luôn 40 × 22). Giữ API cũ để
 * nơi dùng chạy tiếp. DS 7.3 đặt nhãn bên phải công tắc, cả nhãn bấm được.
 */
export function SwitchField({
  id,
  label,
  checked,
  onChange,
  help,
  disabled,
  className,
}: SwitchFieldProps) {
  const helpId = help ? `${id}-help` : undefined
  return (
    <div className={cn("grid gap-1", className)}>
      <label
        className={cn(
          "inline-flex w-fit cursor-pointer items-center gap-2 type-body text-fg",
          disabled && "cursor-not-allowed text-fg-disabled"
        )}
      >
        <Switch
          id={id}
          checked={checked}
          disabled={disabled}
          aria-describedby={helpId}
          onCheckedChange={(next) => onChange(next)}
        />
        {label}
      </label>
      {help && (
        <p id={helpId} className="m-0 pl-12 type-footnote text-fg-subtlest">
          {help}
        </p>
      )}
    </div>
  )
}
