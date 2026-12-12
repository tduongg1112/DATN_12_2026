import type { DefaultRecheck, ReminderSuggestion } from "@/lib/types/plants"

/*
 * Gợi ý nhắc vừa nhận khi tạo cây (P2, A2), giữ trong bộ nhớ để chi tiết cây mở sheet "Gợi ý
 * lịch nhắc" ngay sau khi chuyển trang. A2 từ lượt bệnh kèm lịch "Kiểm tra lại cây" hệ thống vừa
 * đặt, hiện chỉ xem (OQ-120). Chỉ giữ một lần gần nhất. Đọc bằng `pendingSuggestions` (không
 * đổi gì, an toàn khi render chạy hai lần), xoá bằng `clearSuggestions` trong effect.
 */
export interface PendingFollowUp {
  suggestions: ReminderSuggestion[]
  recheck: DefaultRecheck | null
}

const NONE: PendingFollowUp = { suggestions: [], recheck: null }

let pending: ({ plantId: number } & PendingFollowUp) | null = null

export function rememberSuggestions(
  plantId: number,
  followUp: PendingFollowUp
): void {
  pending =
    followUp.suggestions.length > 0 || followUp.recheck
      ? { plantId, ...followUp }
      : null
}

export function pendingSuggestions(plantId: number): PendingFollowUp {
  return pending?.plantId === plantId
    ? { suggestions: pending.suggestions, recheck: pending.recheck }
    : NONE
}

/** Có gì để hỏi tiếp sau khi tạo cây hoặc gắn lượt (H5). */
export function hasFollowUp(followUp: PendingFollowUp): boolean {
  return followUp.suggestions.length > 0 || followUp.recheck !== null
}

export function clearSuggestions(plantId: number): void {
  if (pending?.plantId === plantId) pending = null
}
