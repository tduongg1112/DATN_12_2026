"use client"

import { Bell } from "lucide-react"

import { IconButton } from "@/components/ds/icon-button"
import { CountBadge } from "@/components/ds/status-tag"
import { ROUTES } from "@/lib/navigation"
import { NOTIFICATIONS_TEXT } from "@/lib/notifications"
import { cn } from "@/lib/utils"

import { INVERSE_ICON_BUTTON } from "./nav-link"
import { useText } from "@/lib/i18n"

/**
 * Chuông thông báo (my_plants BR-19; design_system/screens/my_plants.md S6): mở trang thông
 * báo; có chưa đọc thì badge đếm `bg-indicator-danger`, tối đa "99+" (DS 7.6). Số chưa đọc
 * do khung trang tải một lần (`useUnreadCount`) rồi truyền xuống.
 * - `default`: góc trên phải vùng nội dung (≥ 768, Dương chốt 26/11), nền sáng.
 * - `inverse`: thanh trên nền tối của mobile.
 */
export function NotificationButton({
  count,
  tone = "default",
}: {
  count: number
  tone?: "default" | "inverse"
}) {
  const T = useText(NOTIFICATIONS_TEXT)
  return (
    <span className="relative inline-flex shrink-0">
      <IconButton
        label={T.BELL(count)}
        href={ROUTES.notifications}
        size="icon-lg"
        className={cn(tone === "inverse" ? INVERSE_ICON_BUTTON : "text-icon")}
        tooltipSide="bottom"
      >
        <Bell aria-hidden />
      </IconButton>
      <CountBadge
        count={count}
        className="pointer-events-none absolute top-0.5 right-0.5"
      />
    </span>
  )
}
