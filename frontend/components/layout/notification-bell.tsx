"use client"

import * as React from "react"
import { Dialog } from "@base-ui/react/dialog"
import { Bell, X } from "lucide-react"

import { IconButton } from "@/components/ds/icon-button"
import { CountBadge } from "@/components/ds/status-tag"
import { NotificationsList } from "@/components/notifications/notifications-panel"
import { Button, CANVAS_CONTROL_CLASS } from "@/components/ui/button"
import { OVERLAY_CLASS, popupClass, SheetHandle } from "@/components/ui/dialog"
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { UI_TEXT, useText } from "@/lib/i18n"
import { NOTIFICATIONS_TEXT } from "@/lib/notifications"
import { cn } from "@/lib/utils"

/**
 * Chuông thông báo (my_plants BR-19; design_system/screens/my_plants.md S6). Có chưa đọc thì
 * badge đếm `bg-indicator-danger`, tối đa "99+" (DS 7.6). Số chưa đọc do khung trang tải
 * (`useUnreadCount`, 60 giây một lần) rồi truyền xuống.
 * DS3-05, DS4-08: nút tròn trắng trên nền trang, đặt ở hàng tiêu đề trang (≥ 768) và
 * trên thanh trên của mobile; nơi đặt bọc trong vùng `data-on="canvas"`.
 *
 * Từ 10/12 (Dương yêu cầu) bấm chuông mở danh sách thông báo dạng thẻ ngay tại chỗ, không còn
 * trang `/notifications`:
 * - `header` (hàng tiêu đề trang, ≥ 768): panel thả xuống căn mép phải chuông, rộng 400 (tối đa
 *   bề rộng màn trừ 32), cao tối đa min(640, 80% màn), cuộn bên trong; nền `surface-overlay`,
 *   viền `border-subtlest`, bo 16, `shadow-overlay` (DS 7.4, bo theo DS3-03).
 * - `bar` (thanh trên mobile, < 768): sheet đáy có thanh nắm, cao tối đa 90% màn (DS 7.11).
 * Panel gắn lại mỗi lần mở nên luôn tải lại trang 1.
 */
export function NotificationButton({
  count,
  placement = "header",
}: {
  count: number
  placement?: "header" | "bar"
}) {
  const ui = useText(UI_TEXT)
  const T = useText(NOTIFICATIONS_TEXT)
  const [open, setOpen] = React.useState(false)
  const label = T.BELL(count)
  const close = React.useCallback(() => setOpen(false), [])

  const badge = (
    <CountBadge
      count={count}
      className="pointer-events-none absolute -top-0.5 -right-0.5"
    />
  )

  if (placement === "bar") {
    return (
      <span className="relative inline-flex shrink-0">
        <IconButton
          label={label}
          variant="secondary-gray"
          className={cn("text-icon", CANVAS_CONTROL_CLASS)}
          tooltipSide="bottom"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => setOpen(true)}
        >
          <Bell aria-hidden />
        </IconButton>
        {badge}
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Portal>
            <Dialog.Backdrop className={OVERLAY_CLASS} />
            <Dialog.Popup
              className={cn(
                popupClass("form"),
                "flex flex-col gap-4 overflow-hidden"
              )}
            >
              <SheetHandle />
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Dialog.Close
                      render={
                        <Button
                          variant="text"
                          size="icon"
                          className="absolute top-3 right-3 md:top-5.5 md:right-5.5"
                        />
                      }
                      aria-label={ui.CLOSE}
                    />
                  }
                >
                  <X aria-hidden />
                </TooltipTrigger>
                <TooltipContent side="bottom">{ui.CLOSE}</TooltipContent>
              </Tooltip>
              <NotificationsList
                onNavigate={close}
                headerClassName="pr-10"
                className="min-h-0 flex-1 overflow-y-auto"
                renderTitle={(title) => (
                  <Dialog.Title className="m-0 type-section text-fg">
                    {title}
                  </Dialog.Title>
                )}
              />
            </Dialog.Popup>
          </Dialog.Portal>
        </Dialog.Root>
      </span>
    )
  }

  return (
    <span className="relative inline-flex shrink-0">
      <Popover open={open} onOpenChange={setOpen}>
        <Tooltip disabled={open}>
          <TooltipTrigger
            render={
              <PopoverTrigger
                render={
                  <Button
                    variant="secondary-gray"
                    size="icon"
                    aria-label={label}
                    className={cn("text-icon", CANVAS_CONTROL_CLASS)}
                  />
                }
              />
            }
          >
            <Bell aria-hidden />
          </TooltipTrigger>
          <TooltipContent side="bottom">{label}</TooltipContent>
        </Tooltip>
        <PopoverContent
          align="end"
          className="max-h-[min(44rem,80dvh)] w-105 grid-rows-[auto_minmax(0,1fr)] gap-3 p-0"
        >
          <NotificationsList
            onNavigate={close}
            headerClassName="ps-5 pe-4 pt-4"
            className="overflow-y-auto px-4 pb-4"
            renderTitle={(title) => (
              <PopoverTitle className="type-subsection">{title}</PopoverTitle>
            )}
          />
        </PopoverContent>
      </Popover>
      {badge}
    </span>
  )
}
