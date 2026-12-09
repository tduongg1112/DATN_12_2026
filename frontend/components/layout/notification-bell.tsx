"use client"

import { Bell } from "lucide-react"

import { IconButton } from "@/components/ds/icon-button"
import { CountBadge } from "@/components/ds/status-tag"
import { ROUTES } from "@/lib/navigation"
import { NOTIFICATIONS_TEXT } from "@/lib/notifications"

import { useText } from "@/lib/i18n"

/**
 * Chuông thông báo (my_plants BR-19; design_system/screens/my_plants.md S6): mở trang thông
 * báo; có chưa đọc thì badge đếm `bg-indicator-danger`, tối đa "99+" (DS 7.6). Số chưa đọc
 * do khung trang tải một lần (`useUnreadCount`) rồi truyền xuống.
 * Bản v3 (DS3-05, DS3-10): nút tròn trắng trên nền trang, đặt ở hàng tiêu đề trang (≥ 768) và
 * trên thanh trên của mobile; nơi đặt bọc trong vùng `data-on="canvas"`.
 */
export function NotificationButton({ count }: { count: number }) {
  const T = useText(NOTIFICATIONS_TEXT)
  return (
    <span className="relative inline-flex shrink-0">
      <IconButton
        label={T.BELL(count)}
        href={ROUTES.notifications}
        variant="secondary-gray"
        className="text-icon"
        tooltipSide="bottom"
      >
        <Bell aria-hidden />
      </IconButton>
      <CountBadge
        count={count}
        className="pointer-events-none absolute -top-0.5 -right-0.5"
      />
    </span>
  )
}
