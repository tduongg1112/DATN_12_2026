"use client"

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"
import { Check, Minus } from "lucide-react"
import { cn } from "cn"

/**
 * Checkbox (DS 7.3): 16 × 16, bo 4. Tắt: viền `border-line-subtle`, nền trắng, hover viền
 * `border-line-focus`. Bật: nền `bg-control-on`, dấu tích trắng. Chọn một phần: gạch
 * ngang trắng. Vô hiệu: nền `bg-disabled`, viền `border-line-disabled`.
 */
function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "relative inline-grid size-4 shrink-0 cursor-pointer place-items-center rounded-xs border border-line-subtle bg-surface text-fg-inverse outline-none",
        "transition-colors duration-[var(--dur-fast)] ease-standard hover:border-line-focus focus-visible:ring-focus-brand",
        "data-checked:border-control-on data-checked:bg-control-on data-indeterminate:border-control-on data-indeterminate:bg-control-on",
        "data-disabled:cursor-not-allowed data-disabled:border-line-disabled data-disabled:bg-disabled data-disabled:text-fg-disabled",
        // Vùng chạm 44 × 44 trên mobile (DS 4.3)
        "after:absolute after:size-11 after:-translate-1/2 after:top-1/2 after:left-1/2 md:after:hidden",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-items-center data-indeterminate:[&>[data-icon=check]]:hidden not-data-indeterminate:[&>[data-icon=minus]]:hidden"
      >
        <Check data-icon="check" className="size-3 [stroke-width:4]" aria-hidden />
        <Minus data-icon="minus" className="size-3 [stroke-width:4]" aria-hidden />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
