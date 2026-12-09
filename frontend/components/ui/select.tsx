"use client"

import * as React from "react"
import { Select as SelectPrimitive } from "@base-ui/react/select"
import { Check, ChevronDown } from "lucide-react"
import { cn } from "cn"

import { FIELD_CONTROL_CLASS, FIELD_SIZE_CLASS } from "./input"

/**
 * Select (DS 7.2 + 7.4 bản v3), dựng trên `@base-ui/react/select`: ô viên thuốc như input,
 * `ChevronDown` 16 `icon-subtle` bên phải, mở panel dropdown (bo 16, padding 6, `shadow-overlay`,
 * cao tối đa khoảng 8 mục). Mục cao 36, bo 10; đang chọn `bg-item-selected` + dấu `Check`
 * `icon-brand`.
 * Truyền `items` ({ value, label }[]) cho `Select` để ô hiện nhãn thay vì giá trị thô.
 */
const Select = SelectPrimitive.Root

function SelectGroup({ className, ...props }: SelectPrimitive.Group.Props) {
  return (
    <SelectPrimitive.Group
      data-slot="select-group"
      className={cn("grid", className)}
      {...props}
    />
  )
}

function SelectValue({ className, ...props }: SelectPrimitive.Value.Props) {
  return (
    <SelectPrimitive.Value
      data-slot="select-value"
      className={cn("min-w-0 flex-1 truncate text-left", className)}
      {...props}
    />
  )
}

function SelectTrigger({
  className,
  size = "md",
  children,
  ...props
}: SelectPrimitive.Trigger.Props & { size?: keyof typeof FIELD_SIZE_CLASS }) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      className={cn(
        FIELD_CONTROL_CLASS,
        FIELD_SIZE_CLASS[size],
        "flex cursor-pointer items-center gap-2 pr-3.5 data-placeholder:text-fg-placeholder",
        className
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon className="flex shrink-0 text-icon-subtle">
        <ChevronDown className="size-4" aria-hidden />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

function SelectContent({
  className,
  children,
  side = "bottom",
  sideOffset = 4,
  align = "start",
  alignItemWithTrigger = false,
  ...props
}: SelectPrimitive.Popup.Props &
  Pick<
    SelectPrimitive.Positioner.Props,
    "align" | "side" | "sideOffset" | "alignItemWithTrigger"
  >) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignItemWithTrigger={alignItemWithTrigger}
        className="z-[var(--z-dropdown)] outline-none"
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          className={cn(
            "max-h-[min(304px,var(--available-height))] w-(--anchor-width) min-w-50 origin-(--transform-origin) overflow-y-auto rounded-md border border-line-subtlest bg-surface-overlay p-1.5 text-fg shadow-overlay outline-none",
            "transition-[opacity,transform] duration-[var(--dur-base)] ease-standard data-ending-style:opacity-0 data-starting-style:scale-98 data-starting-style:opacity-0",
            className
          )}
          {...props}
        >
          <SelectPrimitive.List>{children}</SelectPrimitive.List>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

function SelectLabel({
  className,
  ...props
}: SelectPrimitive.GroupLabel.Props) {
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-label"
      className={cn(
        "px-2.5 pt-2 pb-1 type-footnote font-semibold text-fg-subtlest",
        className
      )}
      {...props}
    />
  )
}

function SelectItem({
  className,
  children,
  ...props
}: SelectPrimitive.Item.Props) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "flex min-h-9 cursor-pointer items-center gap-2 rounded-sm px-2.5 type-body text-fg outline-none select-none",
        "data-highlighted:bg-item-hover data-selected:bg-item-selected data-selected:font-medium data-selected:data-highlighted:bg-item-selected-hover",
        "data-disabled:cursor-not-allowed data-disabled:text-fg-disabled",
        className
      )}
      {...props}
    >
      <SelectPrimitive.ItemText className="min-w-0 flex-1 truncate">
        {children}
      </SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="flex shrink-0 text-icon-brand">
        <Check className="size-4" aria-hidden />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
}

function SelectSeparator({
  className,
  ...props
}: SelectPrimitive.Separator.Props) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn("-mx-1.5 my-1.5 h-px bg-line-subtlest", className)}
      {...props}
    />
  )
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
