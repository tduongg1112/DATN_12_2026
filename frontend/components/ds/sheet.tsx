"use client"

import * as React from "react"
import { Dialog } from "@base-ui/react/dialog"

import { OVERLAY_CLASS, popupClass, SheetHandle } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

interface SheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: React.ReactNode
  children?: React.ReactNode
  /** Hàng nút cuối. */
  footer?: React.ReactNode
  /** "alertdialog" cho hộp thoại xác nhận. */
  role?: "dialog" | "alertdialog"
  /** Phần tử nhận tiêu điểm khi mở (mặc định phần tử đầu tiên). */
  initialFocus?: React.RefObject<HTMLElement | null>
  /** Đang thực hiện: không cho đóng. */
  busy?: boolean
  className?: string
}

/**
 * Khung hộp thoại dùng chung, vẽ theo DS 7.11: từ 768 là modal giữa màn (nhập liệu 520,
 * xác nhận 440), dưới 768 là sheet đáy có thanh nắm. Tiêu đề `type-section` như `DialogTitle`
 * (v3, Figma O1 → O7; xác nhận: `text-fg-strong`), mô tả `type-body text-fg-subtle`, các khối
 * cách 24, footer căn phải.
 * Giữ tiêu điểm bên trong; `Esc` hoặc bấm nền mờ thì đóng. Giữ API cũ; code mới có thể dùng
 * thẳng `@/components/ui/dialog` hoặc `@/components/ui/alert-dialog`.
 */
export function Sheet({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  role = "dialog",
  initialFocus,
  busy = false,
  className,
}: SheetProps) {
  const alert = role === "alertdialog"
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!busy) onOpenChange(next)
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className={OVERLAY_CLASS} />
        <Dialog.Popup
          role={role}
          initialFocus={initialFocus}
          className={cn(popupClass(alert ? "alert" : "form"), className)}
        >
          <SheetHandle />
          <div className="grid gap-2">
            <Dialog.Title
              className={cn(
                "m-0 type-section",
                alert ? "text-fg-strong" : "text-fg"
              )}
            >
              {title}
            </Dialog.Title>
            {description && (
              <Dialog.Description
                render={<div />}
                className="grid gap-2 type-body text-fg-subtle"
              >
                {description}
              </Dialog.Description>
            )}
          </div>
          {children && <div className="grid min-w-0 gap-4">{children}</div>}
          {footer && (
            <div className="flex flex-col-reverse gap-2 md:flex-row md:justify-end">
              {footer}
            </div>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
