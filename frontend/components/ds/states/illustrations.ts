/**
 * Minh hoạ trạng thái (DS 5.2): 14 ảnh PNG nền trong ở `public/empty-states/`.
 * Đặt `USE_ILLUSTRATIONS = false` nếu muốn quay về icon Lucide trong ô tròn dự phòng.
 */
export const USE_ILLUSTRATIONS = true

export type Illustration =
  | "history-empty"
  | "search-empty"
  | "plants-empty"
  | "reminders-empty"
  | "notifications-empty"
  | "library-empty"
  | "dashboard-empty"
  | "upload"
  | "done"
  | "error"
  | "offline"
  | "not-found"
  | "image-missing"
  | "maintenance"

export function illustrationSrc(name: Illustration): string {
  return `/empty-states/${name}.png`
}
