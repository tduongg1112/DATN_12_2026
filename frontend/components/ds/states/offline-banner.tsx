"use client"

import { WifiOff } from "lucide-react"

import { useOnlineStatus } from "@/hooks/use-online-status"
import { UI_TEXT, useText } from "@/lib/i18n"

/**
 * Mất mạng (DS 7.12): alert `warning` gọn, cố định ở đầu màn; dữ liệu đã tải vẫn hiển thị.
 * Câu "Đang ngoại tuyến." giữ như bản cũ (design/07, OQ-30). DS 7.12 có thêm "Cập nhật lần
 * cuối lúc HH:mm" nhưng specs chưa có câu này nên chưa hiện.
 */
export function OfflineBanner() {
  const online = useOnlineStatus()
  const ui = useText(UI_TEXT)
  if (online) return null

  return (
    <div
      role="status"
      className="sticky top-0 z-[var(--z-toast)] flex min-h-10 items-center justify-center gap-2 bg-warning-subtlest px-4 pt-[calc(8px+env(safe-area-inset-top,0px))] pb-2 type-body font-medium text-fg-warning"
    >
      <WifiOff aria-hidden className="size-5 shrink-0 text-icon-warning" />
      {ui.OFFLINE}
    </div>
  )
}
