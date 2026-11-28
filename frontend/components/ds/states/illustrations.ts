/**
 * Minh hoạ trạng thái (DS 5.2): 14 ảnh PNG nền trong, @2x, ở `public/empty-states/`.
 *
 * DS2-03 (bộ minh hoạ cắt từ ref của công ty có được dùng cho đồ án không) **chưa chốt**.
 * Không được dùng thì đặt `USE_ILLUSTRATIONS = false`: mọi trạng thái tự về phương án dự
 * phòng của DS 5.2 (icon Lucide 24 trong ô tròn 64, nền `bg-neutral-subtlest`), rồi xoá
 * thư mục ảnh.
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
