"use client"

import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"
import { cn } from "cn"

/**
 * Tooltip (DS 7.5): hiện sau 300 ms rê chuột hoặc ngay khi focus bàn phím, ẩn khi rời chuột
 * hoặc nhấn Esc. **Bắt buộc** cho mọi icon button.
 * - Mặc định (tối): nền `surface-inverse`, chữ `text-fg-inverse`, padding 6 12, bo 10.
 * - `tone="light"`: nền `surface-overlay`, chỉ dùng khi tooltip nằm trên nền tối hoặc cho
 *   điểm dữ liệu biểu đồ (DS 7.19).
 */
const TOOLTIP_DELAY_MS = 300

function TooltipProvider({
  delay = TOOLTIP_DELAY_MS,
  ...props
}: TooltipPrimitive.Provider.Props) {
  return (
    <TooltipPrimitive.Provider
      data-slot="tooltip-provider"
      delay={delay}
      {...props}
    />
  )
}

function Tooltip(props: TooltipPrimitive.Root.Props) {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />
}

function TooltipTrigger({
  delay = TOOLTIP_DELAY_MS,
  ...props
}: TooltipPrimitive.Trigger.Props) {
  return (
    <TooltipPrimitive.Trigger
      data-slot="tooltip-trigger"
      delay={delay}
      {...props}
    />
  )
}

function TooltipContent({
  className,
  side = "top",
  sideOffset = 8,
  align = "center",
  tone = "dark",
  children,
  ...props
}: TooltipPrimitive.Popup.Props &
  Pick<TooltipPrimitive.Positioner.Props, "align" | "side" | "sideOffset"> & {
    tone?: "dark" | "light"
  }) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner
        align={align}
        side={side}
        sideOffset={sideOffset}
        className="z-[var(--z-tooltip)]"
      >
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          className={cn(
            "max-w-80 origin-(--transform-origin) rounded-sm px-3 py-1.5 type-footnote font-medium shadow-overlay",
            "transition-[opacity,transform] duration-[var(--dur-base)] ease-standard data-ending-style:opacity-0 data-starting-style:scale-98 data-starting-style:opacity-0",
            tone === "dark"
              ? "bg-surface-inverse text-fg-inverse"
              : "border border-line-subtlest bg-surface-overlay text-fg",
            className
          )}
          {...props}
        >
          {children}
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  )
}

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger }
