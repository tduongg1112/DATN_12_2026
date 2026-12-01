"use client"

import * as React from "react"
import { Dialog as SheetPrimitive } from "@base-ui/react/dialog"
import { X } from "lucide-react"
import { cn } from "cn"

import { Button } from "./button"
import { OVERLAY_CLASS } from "./dialog"
import { UI_TEXT, useText } from "@/lib/i18n"

/**
 * Drawer và sheet (DS 7.11), dựng trên `@base-ui/react/dialog`.
 * - `right`: drawer phải rộng 760, bo 16 ở cạnh trái, padding 24, header cao 64.
 * - `left`: drawer trái chứa điều hướng (sidebar trên mobile, DS2-02).
 * - `bottom`: sheet rộng hết, bo 16 ở 2 góc trên, padding 16 + safe-area.
 */
const SIDE_CLASS = {
  right: cn(
    "inset-y-0 right-0 w-[min(760px,100vw)] rounded-l-2xl p-6",
    "data-ending-style:translate-x-full data-starting-style:translate-x-full"
  ),
  left: cn(
    "inset-y-0 left-0 w-[min(280px,calc(100vw-48px))]",
    "data-ending-style:-translate-x-full data-starting-style:-translate-x-full"
  ),
  bottom: cn(
    "inset-x-0 bottom-0 max-h-[90dvh] rounded-t-2xl p-4 pb-[calc(16px+env(safe-area-inset-bottom,0px))]",
    "data-ending-style:translate-y-full data-starting-style:translate-y-full"
  ),
} as const

function Sheet(props: SheetPrimitive.Root.Props) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />
}

function SheetTrigger(props: SheetPrimitive.Trigger.Props) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetClose(props: SheetPrimitive.Close.Props) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetContent({
  className,
  children,
  side = "right",
  showCloseButton = true,
  closeLabel,
  ...props
}: SheetPrimitive.Popup.Props & {
  side?: keyof typeof SIDE_CLASS
  showCloseButton?: boolean
  closeLabel?: string
}) {
  const ui = useText(UI_TEXT)
  return (
    <SheetPrimitive.Portal>
      <SheetPrimitive.Backdrop className={OVERLAY_CLASS} />
      <SheetPrimitive.Popup
        data-slot="sheet-content"
        data-side={side}
        className={cn(
          "fixed z-[var(--z-modal)] flex flex-col gap-6 overflow-y-auto bg-surface-overlay text-fg shadow-overlay outline-none",
          "transition-[translate] duration-[var(--dur-slow)] ease-standard",
          SIDE_CLASS[side],
          className
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <SheetPrimitive.Close
            render={
              <Button
                variant="text"
                size="icon"
                className="absolute top-3 right-3 md:top-4 md:right-4"
              />
            }
            aria-label={closeLabel ?? ui.CLOSE}
          >
            <X aria-hidden />
          </SheetPrimitive.Close>
        )}
      </SheetPrimitive.Popup>
    </SheetPrimitive.Portal>
  )
}

/** Header của drawer: cao 64, tiêu đề L2 `type-section` (R3 thay `type-h4`). */
function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("flex min-h-10 items-center gap-2 pr-10", className)}
      {...props}
    />
  )
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn("mt-auto flex flex-wrap justify-end gap-2", className)}
      {...props}
    />
  )
}

function SheetTitle({ className, ...props }: SheetPrimitive.Title.Props) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn("m-0 type-section text-fg", className)}
      {...props}
    />
  )
}

function SheetDescription({
  className,
  ...props
}: SheetPrimitive.Description.Props) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("m-0 type-body text-fg-subtle", className)}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
}
