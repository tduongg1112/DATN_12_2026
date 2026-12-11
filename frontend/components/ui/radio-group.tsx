"use client"

import { Radio as RadioPrimitive } from "@base-ui/react/radio"
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group"
import { cn } from "cn"

/** Nhóm radio (DS 7.3). Mỗi mục đặt nhãn bên phải, cách 8, cả nhãn bấm được. */
function RadioGroup({ className, ...props }: RadioGroupPrimitive.Props) {
  return (
    <RadioGroupPrimitive
      data-slot="radio-group"
      className={cn("grid gap-3", className)}
      {...props}
    />
  )
}

/**
 * Radio (DS 7.3): tròn 18. Tắt như checkbox; bật là viền 5px `bg-control-on`, lõi trắng.
 */
function RadioGroupItem({ className, ...props }: RadioPrimitive.Root.Props) {
  return (
    <RadioPrimitive.Root
      data-slot="radio-group-item"
      className={cn(
        "relative size-4.5 shrink-0 cursor-pointer rounded-full border border-line-strong bg-surface outline-none",
        "transition-[border-color,border-width] duration-[var(--dur-fast)] ease-standard hover:border-line-focus focus-visible:ring-focus-brand",
        "data-checked:border-[5px] data-checked:border-control-on",
        "data-disabled:cursor-not-allowed data-disabled:border-line-disabled data-disabled:bg-disabled",
        "after:absolute after:size-11 after:-translate-1/2 after:top-1/2 after:left-1/2 md:after:hidden",
        className
      )}
      {...props}
    />
  )
}

export { RadioGroup, RadioGroupItem }
