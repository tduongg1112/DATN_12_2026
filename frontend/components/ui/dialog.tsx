"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { X } from "lucide-react"
import { cn } from "cn"

import { Button } from "./button"
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip"
import { UI_TEXT, useText } from "@/lib/i18n"

/**
 * Modal (DS 7.11), dựng trên `@base-ui/react/dialog`.
 * - Từ 768: hộp giữa màn, bo 28, padding 28, các khối cách 24. `size`: `form` 520 (nhập
 *   liệu), `content` 880 (nội dung), `alert` 440 (xác nhận, xem `alert-dialog.tsx`).
 * - Dưới 768: sheet đáy rộng hết, bo 28 ở 2 góc trên, padding 20 + safe-area, có thanh nắm
 *   (DS3-10).
 * - Nền mờ `overlay-backdrop`; mở thì focus vào phần tử đầu, Esc trả focus (base-ui).
 */
export const OVERLAY_CLASS = cn(
  "fixed inset-0 z-[var(--z-modal)] bg-[var(--overlay-backdrop)] backdrop-blur-[3px]",
  "transition-opacity duration-[var(--dur-slow)] ease-standard data-ending-style:opacity-0 data-starting-style:opacity-0"
)

const POPUP_SIZE = {
  form: "md:w-[min(520px,calc(100vw-48px))]",
  content: "md:w-[min(880px,calc(100vw-48px))]",
  alert: "md:w-[min(440px,calc(100vw-48px))]",
} as const

export type PopupSize = keyof typeof POPUP_SIZE

/** Lớp chung cho popup modal và alert dialog (sheet trên mobile, hộp giữa màn từ 768). */
export function popupClass(size: PopupSize) {
  return cn(
    "fixed z-[var(--z-modal)] grid gap-6 bg-surface-overlay text-fg shadow-overlay outline-none",
    // Dưới 768: sheet đáy, bo trên 28, padding 20
    "inset-x-0 bottom-0 max-h-[90dvh] overflow-y-auto rounded-t-2xl p-5 pb-[calc(20px+env(safe-area-inset-bottom,0px))]",
    "transition-[translate,opacity,scale] duration-[var(--dur-slow)] ease-standard",
    "data-ending-style:translate-y-full data-starting-style:translate-y-full",
    // Từ 768: hộp giữa màn
    "md:inset-auto md:top-1/2 md:left-1/2 md:max-h-[calc(100dvh-48px)] md:-translate-1/2 md:rounded-2xl md:p-7",
    "md:data-starting-style:-translate-y-1/2 md:data-starting-style:scale-98 md:data-starting-style:opacity-0",
    "md:data-ending-style:-translate-y-1/2 md:data-ending-style:scale-98 md:data-ending-style:opacity-0",
    POPUP_SIZE[size]
  )
}

/** Thanh nắm của sheet dưới 768: 40 × 4, `bg-line`. */
export function SheetHandle() {
  return (
    <div
      aria-hidden
      className="mx-auto -mb-2 h-(--notch-handle-h) w-(--notch-handle-w) shrink-0 rounded-full bg-line md:hidden"
    />
  )
}

function Dialog(props: DialogPrimitive.Root.Props) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

function DialogTrigger(props: DialogPrimitive.Trigger.Props) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogClose(props: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogContent({
  className,
  children,
  size = "form",
  showCloseButton = true,
  closeLabel,
  ...props
}: DialogPrimitive.Popup.Props & {
  size?: Exclude<PopupSize, "alert">
  showCloseButton?: boolean
  /** `aria-label` của nút đóng `X`. */
  closeLabel?: string
}) {
  const ui = useText(UI_TEXT)
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop className={OVERLAY_CLASS} />
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        className={cn(popupClass(size), className)}
        {...props}
      >
        <SheetHandle />
        {children}
        {showCloseButton && (
          <Tooltip>
            <TooltipTrigger
              render={
                <DialogPrimitive.Close
                  render={
                    <Button
                      variant="text"
                      size="icon"
                      className="absolute top-3 right-3 md:top-5.5 md:right-5.5"
                    />
                  }
                  aria-label={closeLabel ?? ui.CLOSE}
                />
              }
            >
              <X aria-hidden />
            </TooltipTrigger>
            <TooltipContent side="bottom">
              {closeLabel ?? ui.CLOSE}
            </TooltipContent>
          </Tooltip>
        )}
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  )
}

/** Header: tiêu đề `type-section` + mô tả một câu. Không kẻ viền dưới. */
function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("grid gap-1.5 pr-10", className)}
      {...props}
    />
  )
}

/** Footer: hành động căn phải (mobile xếp dọc, nút chính ở dưới cùng). Không kẻ viền trên. */
function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 md:flex-row md:justify-end",
        className
      )}
      {...props}
    />
  )
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("m-0 type-section text-fg-strong", className)}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn("m-0 type-body text-fg-subtle", className)}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
}
