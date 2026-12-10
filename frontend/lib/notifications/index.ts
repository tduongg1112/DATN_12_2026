/**
 * Chữ giao diện thông báo (design_system/screens/my_plants.md S6). Câu ✎ do Claude soạn, Dương duyệt
 * 23/11 (OQ-51). Từ 10/12 thông báo mở trong panel thả xuống từ chuông (dưới 768 là sheet đáy),
 * không còn trang `/notifications` (Dương yêu cầu 10/12). Hai bản `vi`, `en` cùng kiểu (feature `i18n`, TD-40); component lấy bằng
 * `useText(NOTIFICATIONS_TEXT)`. Bản tiếng Anh ✎ Claude dịch theo DS 9.1 (OQ-80), chờ Dương duyệt.
 * Tiêu đề và nội dung từng thông báo do backend viết theo ngôn ngữ người nhận, không dịch ở đây.
 */
const vi = {
  /** ✎ */
  TITLE: "Thông báo",
  /** ✎ nhãn nút chuông */
  BELL: (unread: number) =>
    unread > 0 ? `Thông báo, ${unread} chưa đọc` : "Thông báo",
  /** ✎ */
  MARK_ALL: "Đánh dấu tất cả đã đọc",
  /** ✎ */
  EMPTY: "Chưa có thông báo nào.",
  /** ✎ */
  LOAD_MORE: "Xem thêm",
  /** ✎ chỉ cho trình đọc màn hình (khung chờ) */
  LOADING: "Đang tải",
  /** ✎ chỉ cho trình đọc màn hình: thẻ thông báo chưa đọc (thêm 10/12) */
  UNREAD: "Chưa đọc",
}

const en: typeof vi = {
  TITLE: "Notifications",
  BELL: (unread) =>
    unread > 0 ? `Notifications, ${unread} unread` : "Notifications",
  MARK_ALL: "Mark all as read",
  EMPTY: "No notifications yet.",
  LOAD_MORE: "Load more",
  LOADING: "Loading",
  UNREAD: "Unread",
}

export const NOTIFICATIONS_TEXT = { vi, en }

/** N1: 20 thông báo mỗi lần. */
export const NOTIFICATIONS_PAGE_SIZE = 20
/** Tải lại số chưa đọc mỗi 60 giây khi tab đang hiện (design_system/screens/my_plants.md S6). */
export const UNREAD_POLL_MS = 60_000

/*
 * Báo cho chuông tải lại số chưa đọc sau khi người dùng đánh dấu đã đọc trong panel thông báo.
 */
const listeners = new Set<() => void>()

export function onUnreadChanged(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function unreadChanged(): void {
  listeners.forEach((listener) => listener())
}
