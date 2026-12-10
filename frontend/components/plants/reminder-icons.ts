import {
  Bell,
  Droplets,
  SprayCan,
  Sprout,
  Stethoscope,
  type LucideIcon,
} from "lucide-react"

import type { ReminderType } from "@/lib/types/plants"

/**
 * Icon theo loại lịch nhắc (OQ-83), dùng chung cho card "Lịch nhắc" của chi tiết cây và thẻ
 * thông báo (Dương yêu cầu 10/12). Thông báo không gắn lịch nhắc dùng `Bell`.
 */
export const REMINDER_ICONS: Record<ReminderType, LucideIcon> = {
  RECHECK: Stethoscope,
  WATERING: Droplets,
  FERTILIZING: Sprout,
  TREATMENT: SprayCan,
  OTHER: Bell,
}

/** Icon của một thông báo: theo loại lịch nhắc, không gắn lịch nhắc thì `Bell`. */
export function reminderIcon(type: ReminderType | null): LucideIcon {
  return type ? REMINDER_ICONS[type] : Bell
}
