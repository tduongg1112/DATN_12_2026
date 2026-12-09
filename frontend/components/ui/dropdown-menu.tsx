"use client"

import * as React from "react"
import { Menu as MenuPrimitive } from "@base-ui/react/menu"
import { Check } from "lucide-react"
import { cn } from "cn"

/**
 * Dropdown menu (DS 7.4), dựng trên `@base-ui/react/menu`.
 * - Panel (bản v3): nền `surface-overlay`, viền `border-line-subtlest`, bo 16, padding 6,
 *   `shadow-overlay`, cách control 4, rộng 200–320, cao tối đa khoảng 8 mục.
 * - Mục cao 36 (2 dòng: 56), padding ngang 10, bo 10, icon 16, chữ `type-body`.
 * - Hover hoặc focus bàn phím `bg-item-hover`; hành động nguy hiểm `variant="danger"`.
 * Bàn phím (lên/xuống, Enter, Esc trả focus) do base-ui xử lý.
 */
const ITEM_CLASS = cn(
  "flex min-h-9 cursor-pointer items-center gap-2 rounded-sm px-2.5 type-body text-fg outline-none select-none",
  "data-highlighted:bg-item-hover data-disabled:cursor-not-allowed data-disabled:text-fg-disabled",
  "[&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-icon"
)
const DANGER_CLASS = "text-fg-danger [&_svg]:text-icon-danger"

function DropdownMenu(props: MenuPrimitive.Root.Props) {
  return <MenuPrimitive.Root data-slot="dropdown-menu" {...props} />
}

function DropdownMenuTrigger(props: MenuPrimitive.Trigger.Props) {
  return <MenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} />
}

function DropdownMenuContent({
  className,
  side = "bottom",
  sideOffset = 4,
  align = "start",
  ...props
}: MenuPrimitive.Popup.Props &
  Pick<MenuPrimitive.Positioner.Props, "align" | "side" | "sideOffset">) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        collisionPadding={16}
        className="z-[var(--z-dropdown)] outline-none"
      >
        <MenuPrimitive.Popup
          data-slot="dropdown-menu-content"
          className={cn(
            "max-h-[min(304px,var(--available-height))] min-w-50 max-w-80 origin-(--transform-origin) overflow-y-auto rounded-md border border-line-subtlest bg-surface-overlay p-1.5 text-fg shadow-overlay outline-none",
            "transition-[opacity,transform] duration-[var(--dur-base)] ease-standard data-ending-style:opacity-0 data-starting-style:scale-98 data-starting-style:opacity-0",
            className
          )}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

function DropdownMenuGroup(props: MenuPrimitive.Group.Props) {
  return <MenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />
}

/** Nhãn nhóm `type-footnote font-semibold text-fg-subtlest`, padding 8 10 4. */
function DropdownMenuLabel({
  className,
  ...props
}: MenuPrimitive.GroupLabel.Props) {
  return (
    <MenuPrimitive.GroupLabel
      data-slot="dropdown-menu-label"
      className={cn(
        "px-2.5 pt-2 pb-1 type-footnote font-semibold text-fg-subtlest",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuItem({
  className,
  variant = "default",
  ...props
}: MenuPrimitive.Item.Props & { variant?: "default" | "danger" }) {
  return (
    <MenuPrimitive.Item
      data-slot="dropdown-menu-item"
      className={cn(ITEM_CLASS, variant === "danger" && DANGER_CLASS, className)}
      {...props}
    />
  )
}

/** Mục là liên kết (vd "Hồ sơ"); dùng `render={<Link href=… />}`. */
function DropdownMenuLinkItem({
  className,
  ...props
}: MenuPrimitive.LinkItem.Props) {
  return (
    <MenuPrimitive.LinkItem
      data-slot="dropdown-menu-link-item"
      className={cn(ITEM_CLASS, className)}
      {...props}
    />
  )
}

/** Mục chọn một: đang chọn `bg-item-selected`, chữ `font-medium`, `Check` 16 ở cuối. */
function DropdownMenuRadioGroup(props: MenuPrimitive.RadioGroup.Props) {
  return (
    <MenuPrimitive.RadioGroup data-slot="dropdown-menu-radio-group" {...props} />
  )
}

function DropdownMenuRadioItem({
  className,
  children,
  ...props
}: MenuPrimitive.RadioItem.Props) {
  return (
    <MenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      className={cn(
        ITEM_CLASS,
        "data-checked:bg-item-selected data-checked:font-medium data-checked:data-highlighted:bg-item-selected-hover",
        className
      )}
      {...props}
    >
      <span className="min-w-0 flex-1 truncate">{children}</span>
      <MenuPrimitive.RadioItemIndicator className="flex [&_svg]:text-icon-brand">
        <Check aria-hidden />
      </MenuPrimitive.RadioItemIndicator>
    </MenuPrimitive.RadioItem>
  )
}

function DropdownMenuSeparator({
  className,
  ...props
}: MenuPrimitive.Separator.Props) {
  return (
    <MenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn("-mx-1.5 my-1.5 h-px bg-line-subtlest", className)}
      {...props}
    />
  )
}

export {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuLinkItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
}
