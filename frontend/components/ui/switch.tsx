"use client"

import { Switch as SwitchPrimitive } from "@base-ui/react/switch"
import { cn } from "cn"

/**
 * Switch (DS 7.3): **luôn 40 × 22**, núm trắng 18. Tắt `bg-control-off`, bật
 * `bg-control-on`, vô hiệu mờ 50%. Không có icon, không có bản nhỏ. Nhãn đặt bên phải,
 * cách 8 (nơi dùng bọc trong `label`).
 */
function Switch({ className, ...props }: SwitchPrimitive.Root.Props) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "relative inline-flex h-[22px] w-10 shrink-0 cursor-pointer items-center rounded-full bg-control-off p-0.5 outline-none",
        "transition-colors duration-[var(--dur-fast)] ease-standard",
        "hover:bg-control-off-hover data-checked:bg-control-on data-checked:hover:bg-control-on-hover",
        "focus-visible:ring-focus-brand data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="block size-[18px] rounded-full bg-surface shadow-btn transition-transform duration-[var(--dur-fast)] ease-standard data-checked:translate-x-[18px]"
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
