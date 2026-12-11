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

const TONE: Record<ToastTone, { icon: string; Icon: LucideIcon }> = {
  success: { icon: "text-highlight", Icon: CircleCheck },
  warning: { icon: "text-fg-inverse-danger", Icon: TriangleAlert },
  danger: { icon: "text-fg-inverse-danger", Icon: CircleAlert },
  info: { icon: "text-fg-inverse", Icon: Info },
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
          // v4 (DS4-07): kính tối nổi ở mọi bề rộng, bo 24, icon tô thẳng màu tone.
          "glass-dark pointer-events-auto flex w-fit max-w-100 items-start gap-2.5 rounded-xl py-3 pr-3.5 pl-4 shadow-overlay max-md:w-full",
          "transition-[translate,opacity] duration-[var(--dur-base)] ease-standard data-ending-style:opacity-0 data-limited:hidden data-starting-style:-translate-y-2 data-starting-style:opacity-0"
        )}
      >
        {toneStyle && (
          <toneStyle.Icon
            aria-hidden
            className={cn("mt-px size-5 shrink-0", toneStyle.icon)}
          />
        )}
        <Toast.Content className="min-w-0 flex-1 self-center">
          <Toast.Description className="m-0 type-body-sm font-medium text-fg-inverse" />
        </Toast.Content>
        <Toast.Action className="-my-1 shrink-0 cursor-pointer rounded-full px-2.5 py-1 type-body-sm font-medium text-highlight outline-none hover:bg-white/12 focus-visible:ring-focus-inverse" />
        {/* Icon button nên có tooltip (DS 7.5). */}
        <Tooltip>
          <TooltipTrigger
            render={
              <Toast.Close
                aria-label={ui.CLOSE}
                className="relative -my-0.5 grid size-6 shrink-0 cursor-pointer place-items-center rounded-full text-fg-inverse-subtle outline-none after:absolute after:top-1/2 after:left-1/2 after:min-h-11 after:min-w-11 after:-translate-1/2 hover:bg-white/12 hover:text-fg-inverse focus-visible:ring-focus-inverse md:after:hidden"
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
