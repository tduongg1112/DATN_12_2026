"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"

import { Sheet } from "./sheet"

interface ConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: React.ReactNode
  confirmLabel: string
  cancelLabel: string
  onConfirm: () => void
  /** "destructive" (mặc định, Primary Negative) cho xoá; "default" (Primary) cho xác nhận thường. */
  confirmVariant?: "destructive" | "default"
  /** Đang thực hiện: khoá hai nút, không cho đóng. */
  busy?: boolean
}

/**
 * Hộp thoại xác nhận (DS 7.11 "Alert dialog"), dựng trên `Sheet`: Secondary Gray "Huỷ" +
 * Primary hoặc Primary Negative. Tiêu điểm vào nút huỷ khi mở để tránh bấm nhầm.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel,
  onConfirm,
  confirmVariant = "destructive",
  busy = false,
}: ConfirmDialogProps) {
  const cancelRef = React.useRef<HTMLButtonElement>(null)

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      role="alertdialog"
      initialFocus={cancelRef}
      busy={busy}
      footer={
        <>
          <Button
            ref={cancelRef}
            variant="secondary-gray"
            disabled={busy}
            onClick={() => onOpenChange(false)}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={confirmVariant === "destructive" ? "primary-negative" : "primary"}
            loading={busy}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </>
      }
    />
  )
}
