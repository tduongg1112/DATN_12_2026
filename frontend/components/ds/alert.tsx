"use client"

import * as React from "react"
import {
  CircleAlert,
  CircleCheck,
  Info,
  TriangleAlert,
  X,
  type LucideIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

import { IconButton } from "./icon-button"
import { UI_TEXT, useText } from "@/lib/i18n"

export type AlertTone = "success" | "warning" | "danger" | "info"

const TONE: Record<
  AlertTone,
  { box: string; icon: string; title: string; Icon: LucideIcon }
> = {
  success: {
    box: "bg-success-subtlest",
    icon: "text-icon-success",
    title: "text-fg",
    Icon: CircleCheck,
  },
  warning: {
    box: "bg-warning-subtlest",
    icon: "text-icon-warning",
    title: "text-fg-warning",
    Icon: TriangleAlert,
  },
  danger: {
    box: "bg-danger-subtlest",
    icon: "text-icon-danger",
    title: "text-fg-danger",
    Icon: CircleAlert,
  },
  info: {
    box: "bg-info-subtlest",
    icon: "text-icon-info",
    title: "text-fg-info",
    Icon: Info,
  },
}

/**
 * Alert trong trang (DS 7.12): padding 12 16, bo 8, nền theo tone, không viền. Icon 20 màu
 * tone; tiêu đề `type-body font-medium` màu tone; mô tả `type-body text-fg`. Hành động
 * (link hoặc nút S) ở cuối, nút đóng tuỳ chọn. `compact`: một dòng, cao 40.
 */
export function Alert({
  tone,
  title,
  children,
  action,
  onClose,
  closeLabel,
  compact = false,
  role,
  className,
}: {
  tone: AlertTone
  title?: React.ReactNode
  children?: React.ReactNode
  action?: React.ReactNode
  onClose?: () => void
  closeLabel?: string
  compact?: boolean
  /** "alert" cho lỗi cần báo ngay; "status" cho thông tin. */
  role?: "alert" | "status"
  className?: string
}) {
  const ui = useText(UI_TEXT)
  const { box, icon, title: titleClass, Icon } = TONE[tone]
  return (
    <div
      role={role}
      data-slot="alert"
      className={cn(
        "flex gap-3 px-4.5",
        compact ? "min-h-11 items-center rounded-full py-2" : "items-start rounded-lg py-3.5",
        box,
        className
      )}
    >
      <Icon
        aria-hidden
        className={cn("size-5 shrink-0", icon, !compact && "mt-px")}
      />
      <div
        className={cn(
          "min-w-0 flex-1",
          compact ? "flex flex-wrap items-baseline gap-x-2" : "grid gap-0.5"
        )}
      >
        {title && (
          <p className={cn("m-0 type-body font-medium", titleClass)}>{title}</p>
        )}
        {children && <div className="type-body text-fg">{children}</div>}
      </div>
      {action && <div className="flex shrink-0 items-center">{action}</div>}
      {onClose && (
        <IconButton
          label={closeLabel ?? ui.CLOSE}
          size="icon-sm"
          className="shrink-0"
          onClick={onClose}
        >
          <X aria-hidden />
        </IconButton>
      )}
    </div>
  )
}
