"use client"

import * as React from "react"
import { Toast } from "@base-ui/react/toast"
import {
  CircleAlert,
  CircleCheck,
  Info,
  TriangleAlert,
  X,
  type LucideIcon,
} from "lucide-react"

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { UI_TEXT, useText } from "@/lib/i18n"

/**
 * Thông báo nổi (DS 7.13). Trình quản lý dùng chung toàn app, nên toast vẫn hiện sau khi
 * chuyển trang (vd "Tạo tài khoản thành công" rồi chuyển về trang chủ, BR-06).
 * - Kiểu trung tính (kết quả thao tác): nền `surface-overlay`; có `tone` thì thêm icon
 *   trong ô tròn 32 nền `bg-*-subtlest`.
 * - Góc trên phải, dưới thanh trên vùng nội dung 16 (từ 768: cách đỉnh 56 + 16, cách mép 24);
 *   giữa trên (mobile).
 * - Tối đa 3 toast, mới ở trên. Tự ẩn: thường 4 giây; có nút hành động 5 giây (BR-08
 *   history); `tone: "danger"` không tự ẩn.
 */
const toastManager = Toast.createToastManager()

const TOAST_TIMEOUT_MS = 4000
const TOAST_ACTION_TIMEOUT_MS = 5000

export type ToastTone = "success" | "warning" | "danger" | "info"

const TONE: Record<
  ToastTone,
  { tile: string; icon: string; Icon: LucideIcon }
> = {
  success: {
    tile: "bg-success-subtlest",
    icon: "text-icon-success",
    Icon: CircleCheck,
  },
  warning: {
    tile: "bg-warning-subtlest",
    icon: "text-icon-warning",
    Icon: TriangleAlert,
  },
  danger: {
    tile: "bg-danger-subtlest",
    icon: "text-icon-danger",
    Icon: CircleAlert,
  },
  info: { tile: "bg-info-subtlest", icon: "text-icon-info", Icon: Info },
}

export interface NotifyOptions {
  /** Nút hành động, vd "Hoàn tác" (history BR-08). Bấm thì đóng thông báo. */
  action?: { label: string; onClick: () => void }
  /** Thời gian hiện (ms). Mặc định 4 giây; có nút hành động 5 giây; lỗi không tự ẩn. */
  timeout?: number
  /** Có tone thì hiện icon theo tone (DS 7.13). Bỏ trống: toast trung tính chỉ có chữ. */
  tone?: ToastTone
}

interface ToastData {
  tone?: ToastTone
}

export function notify(message: string, options: NotifyOptions = {}): void {
  const { action, tone } = options
  const timeout =
    options.timeout ??
    (tone === "danger"
      ? 0
      : action
        ? TOAST_ACTION_TIMEOUT_MS
        : TOAST_TIMEOUT_MS)
  const id: string = toastManager.add<ToastData>({
    description: message,
    timeout,
    data: { tone },
    // Có nút hoặc là lỗi thì báo ngay cho trình đọc màn hình.
    priority: action || tone === "danger" ? "high" : "low",
    actionProps: action
      ? {
          children: action.label,
          onClick: () => {
            toastManager.close(id)
            action.onClick()
          },
        }
      : undefined,
  })
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  return (
    <Toast.Provider
      toastManager={toastManager}
      timeout={TOAST_TIMEOUT_MS}
      limit={3}
    >
      {children}
      <Toast.Portal>
        <Toast.Viewport className="pointer-events-none fixed inset-x-0 top-0 z-[var(--z-toast)] flex flex-col items-center gap-2 px-4 pt-[calc(16px+env(safe-area-inset-top,0px))] md:right-0 md:left-auto md:items-end md:px-6 md:pt-[72px]">
          <ToastList />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  )
}

function ToastList() {
  const ui = useText(UI_TEXT)
  const { toasts } = Toast.useToastManager()
  return toasts.map((toast) => {
    const tone = (toast.data as ToastData | undefined)?.tone
    const toneStyle = tone ? TONE[tone] : null
    return (
      <Toast.Root
        key={toast.id}
        toast={toast}
        swipeDirection="up"
        className={cn(
          "pointer-events-auto flex w-full max-w-100 items-start gap-3 rounded-md border border-line-subtlest bg-surface-overlay px-4 py-3 text-fg shadow-overlay md:w-80",
          // Bộ mobile (`05` mục Phản hồi, DS2-33): khối đen than bo 24, không viền.
          "max-md:rounded-(--radius-m-inner) max-md:border-transparent max-md:bg-surface-inverse max-md:py-3.5 max-md:text-fg-inverse",
          "transition-[translate,opacity] duration-[var(--dur-base)] ease-standard data-ending-style:opacity-0 data-limited:hidden data-starting-style:-translate-y-2 data-starting-style:opacity-0"
        )}
      >
        {toneStyle && (
          <span
            aria-hidden
            className={cn(
              "grid size-8 shrink-0 place-items-center rounded-full",
              toneStyle.tile
            )}
          >
            <toneStyle.Icon className={cn("size-5", toneStyle.icon)} />
          </span>
        )}
        <Toast.Content className="min-w-0 flex-1 self-center">
          <Toast.Description className="m-0 type-body text-fg max-md:text-fg-inverse" />
        </Toast.Content>
        <Toast.Action className="-my-1 shrink-0 cursor-pointer rounded-md px-2 py-1 type-body font-medium text-fg-brand outline-none hover:bg-neutral-subtle-hover focus-visible:ring-focus-brand max-md:rounded-full max-md:text-highlight max-md:hover:bg-surface-inverse-hover max-md:focus-visible:ring-focus-inverse" />
        {/* Icon button nên có tooltip (DS 7.5). */}
        <Tooltip>
          <TooltipTrigger
            render={
              <Toast.Close
                aria-label={ui.CLOSE}
                className="-my-0.5 grid size-6 shrink-0 cursor-pointer place-items-center rounded-sm text-icon-subtle outline-none hover:bg-neutral-subtle-hover focus-visible:ring-focus-neutral max-md:rounded-full max-md:text-icon-inverse max-md:hover:bg-surface-inverse-hover max-md:focus-visible:ring-focus-inverse"
              />
            }
          >
            <X className="size-4" aria-hidden />
          </TooltipTrigger>
          <TooltipContent side="bottom">{ui.CLOSE}</TooltipContent>
        </Tooltip>
      </Toast.Root>
    )
  })
}
