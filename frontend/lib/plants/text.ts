import type { Localized } from "@/lib/i18n"
import type { ManualStatus, ReminderType } from "@/lib/types/plants"

/**
 * Chữ giao diện của feature `my_plants` (design_system/screens/my_plants.md). Câu lấy từ C4 hoặc
 * specs được chép nguyên văn; câu đánh dấu ✎ do Claude soạn, Dương duyệt 23/11 (OQ-51).
 * Hai bản `vi`, `en` cùng kiểu (feature `i18n`, TD-40); component lấy bằng
 * `useText(PLANTS_TEXT)`. Bản tiếng Anh ✎ Claude dịch theo DS 9.1 (OQ-80), chờ Dương duyệt.
 */
const vi = {
  /** Dock, C4 UC04 bước 1 */
  PAGE_TITLE: "Cây trồng của tôi",
  /** C4 bước 3 */
  ADD: "Thêm cây",
  /** C4 bước 5 */
  SAVE: "Lưu",
  /** ✎ */
  CANCEL: "Huỷ",
  /** ✎ */
  LOAD_MORE: "Xem thêm",
  /** ✎ */
  LAST_DIAGNOSED: (date: string) => `Chẩn đoán gần nhất: ${date}`,
  /** C4 2.1, BR-12 */
  EMPTY: "Bạn chưa thêm cây nào",
  /** C4 2.1 */
  DIAGNOSE_NOW: "Chẩn đoán ngay",

  // S2, S4
  /** ✎ */
  EDIT_TITLE: "Sửa thông tin cây",
  /** C4 bước 4 */
  NAME: "Tên gọi",
  CROP: "Loại cây",
  PLANTED_DATE: "Ngày trồng",
  AVATAR: "Ảnh đại diện",
  NOTE: "Vị trí hoặc ghi chú",
  /** C4 6.1, BR-02 */
  REQUIRED: "Vui lòng nhập tên gọi và chọn loại cây",
  /** ✎ */
  PLANTED_FUTURE: "Ngày trồng không được sau hôm nay",
  /** C4 bước 6 */
  ADDED: "Đã thêm cây",
  /** C4 10d */
  UPDATED: "Đã cập nhật",

  // S3
  /** C4 bước 8, 9a */
  DIAGNOSE_AGAIN: "Chẩn đoán lại",
  /** C4 9b */
  UPDATE_STATUS: "Cập nhật tình trạng",
  /** C4 9c */
  ADD_NOTE: "Thêm ghi chú",
  /** C4 9d */
  EDIT: "Chỉnh sửa",
  /** C4 9e */
  DELETE: "Xoá cây",
  /** C4 11e */
  DELETED: "Đã xoá cây",
  /** ✎ */
  LAST_DIAGNOSED_LABEL: "Chẩn đoán gần nhất",
  /** ✎ */
  CURRENT_DISEASE: "Bệnh đang mắc",
  /** ✎ */
  TREATMENT: "Hướng xử lý",
  /** C4 12e */
  VIEW_DISEASE: "Xem chi tiết bệnh",
  /** ✎ */
  REMINDERS: "Lịch nhắc",
  /** ✎ */
  TIMELINE: "Dòng thời gian",
  /** ✎ */
  CARE_NOTE: "Ghi chú chăm sóc",
  /** ✎ */
  STATUS_CHANGED: (label: string) => `Cập nhật tình trạng: ${label}`,
  /** ✎ */
  TIMELINE_EMPTY: "Chưa có hoạt động nào.",
  /** ✎ */
  BACK_TO_PLANTS: "Về cây trồng của tôi",

  // H1 → H3, H6
  /** ✎ */
  DELETE_TITLE: (name: string) => `Xoá cây ${name}?`,
  /** ✎ BR-11 */
  DELETE_BODY:
    "Các lần chẩn đoán của cây vẫn được giữ trong lịch sử tra cứu. Nhật ký chăm sóc và lịch nhắc của cây sẽ bị xoá.",
  /** ✎ */
  STATUS_SAVED: "Đã cập nhật tình trạng",
  /** ✎ */
  NOTE_CONTENT: "Nội dung",
  /** C4 9c (ví dụ) */
  NOTE_PLACEHOLDER: "Phun thuốc lần 1",
  /** ✎ */
  NOTE_DATE: "Ngày thực hiện",
  /** ✎ */
  NOTE_IMAGE: "Ảnh (tuỳ chọn)",
  /** ✎ */
  NOTE_REQUIRED: "Vui lòng nhập nội dung ghi chú",
  /** ✎ */
  NOTE_DATE_FUTURE: "Ngày thực hiện không được sau hôm nay",
  /** ✎ */
  NOTE_ADDED: "Đã thêm ghi chú",
  /** ✎ */
  RECOVERED_TITLE: "Cây đã khỏi bệnh?",
  /** ✎ */
  RECOVERED_BODY: (name: string) =>
    `Lần chẩn đoán này cho kết quả khoẻ mạnh. Chuyển ${name} sang "Đã khỏi"?`,
  /** Bảng 4.8 */
  RECOVERED: "Đã khỏi",
  /** ✎ */
  LATER: "Để sau",

  // S5 và màn chẩn đoán
  /** C4 UC02 bước 14 */
  SAVE_TO_PLANT: "Lưu vào cây trồng của tôi",
  /** ✎ Bản rút gọn khi nút chỉ rộng nửa card kết quả (v2.1, Dương duyệt 30/11). */
  SAVE_TO_PLANT_SHORT: "Lưu vào cây trồng",
  /** C4 UC02 bước 15 */
  SAVED_TO_PLANT: "Đã lưu vào hồ sơ cây",
  /** ✎ */
  SAVED_TO_PLANT_NAMED: (name: string) => `Đã lưu vào hồ sơ cây ${name}`,
  /** ✎ */
  CREATE_PLANT: "Tạo cây mới",
  /** ✎ */
  NO_PLANTS: "Bạn chưa có cây nào.",
  /** ✎ OQ-50 */
  CROP_MISMATCH: (plantCrop: string, diagnosisCrop: string) =>
    `Cây này là ${plantCrop}, khác loại cây của lần chẩn đoán (${diagnosisCrop}).`,
  /** ✎ */
  DIAGNOSE_FOR: (name: string) => `Chẩn đoán cho cây ${name}`,

  // Nhắc việc (đợt 2; CR 01/12, OQ-83)
  /** Dương đặt 01/12 (OQ-83), thay "Nhắc tôi kiểm tra lại" của C4 9f */
  REMIND_ME: "Đặt lịch nhắc",
  /** ✎ OQ-83 */
  REMINDER_TYPE: "Loại lịch nhắc",
  /** ✎ OQ-83 */
  REMINDER_DATE: "Ngày nhắc",
  /** ✎ OQ-83 */
  REMINDER_TIME: "Giờ nhắc",
  /** ✎ OQ-83 */
  REMINDER_NOTE: "Ghi chú (tuỳ chọn)",
  /** ✎ OQ-83 */
  REMINDER_NOTE_PLACEHOLDER:
    "Ví dụ: Phun thuốc gốc đồng, pha 20 ml cho bình 8 lít",
  /** ✎ OQ-83 */
  REMIND_AT_REQUIRED: "Vui lòng chọn ngày và giờ nhắc",
  /** ✎ OQ-83 */
  REMIND_AT_PAST: "Thời gian nhắc phải sau thời điểm hiện tại",
  /** ✎ OQ-83 */
  REMINDER_SET: "Đã đặt lịch nhắc",
  /** ✎ */
  NEXT_AT: (time: string) => `Lần tới: ${time}`,
  /** ✎ */
  EVERY: (days: number) => `mỗi ${days} ngày`,
  /** ✎ */
  SUGGEST_TITLE: "Gợi ý lịch nhắc",
  /** ✎ */
  SUGGEST: {
    WATERING: (days: number) => `Tưới nước mỗi ${days} ngày`,
    FERTILIZING: (days: number) => `Bón phân mỗi ${days} ngày`,
  },
  /** ✎ */
  CREATE_REMINDERS: "Tạo lịch nhắc",
  /** ✎ */
  SKIP: "Bỏ qua",
  /** ✎ */
  REMINDERS_CREATED: "Đã tạo lịch nhắc",

  /* H5 khi lượt bệnh được áp vào cây (OQ-120, Dương yêu cầu 12/12). */
  /** ✎ dòng chỉ xem: lịch nhắc mặc định đã tự đặt (BR-20) */
  SUGGEST_RECHECK: (days: number) => `Kiểm tra lại cây sau ${days} ngày`,
  /** ✎ dòng phụ của lịch kiểm tra lại */
  RECHECK_PLACED: (time: string) => `Hệ thống đã tự đặt · ${time}`,
  /** ✎ tiêu đề H5 khi không còn gợi ý tưới, bón (A1, D1) */
  RECHECK_TITLE: "Lịch kiểm tra lại cây",
  /** ✎ tiêu đề lưu ý chăm sóc khi cây bệnh */
  DISEASE_CARE_TITLE: "Khi cây đang bệnh",
  /** ✎ lưu ý chung cho mọi bệnh (nguồn ở docs/my_plants/care_interval_research.md) */
  DISEASE_CARE:
    "Tưới vào gốc, vào buổi sáng, tránh làm ướt lá. Không bón thừa phân đạm cho đến khi cây khỏi.",
  /** ✎ nút đóng H5 khi chỉ có thông tin */
  GOT_IT: "Đã hiểu",

  /* Sửa, xoá lịch nhắc và ghi chú chăm sóc (US-13, US-14; OQ-117, Dương yêu cầu 10/12). */
  /** ✎ nhãn nút "⋯" (trình đọc màn hình và tooltip) */
  ITEM_ACTIONS: (name: string) => `Tuỳ chọn cho ${name}`,
  /** ✎ mục menu */
  EDIT_ITEM: "Sửa",
  /** ✎ mục menu */
  DELETE_ITEM: "Xoá",
  /** ✎ tiêu đề sheet sửa lịch nhắc */
  EDIT_REMINDER: "Sửa lịch nhắc",
  /** ✎ */
  REMINDER_UPDATED: "Đã cập nhật lịch nhắc",
  /** ✎ */
  DELETE_REMINDER_TITLE: (title: string) => `Xoá lịch nhắc "${title}"?`,
  /** ✎ */
  DELETE_REMINDER_BODY:
    "Lịch nhắc sẽ không còn gửi thông báo. Các thông báo đã nhận vẫn được giữ.",
  /** ✎ */
  REMINDER_DELETED: "Đã xoá lịch nhắc",
  /** ✎ tiêu đề sheet sửa ghi chú */
  EDIT_NOTE: "Sửa ghi chú",
  /** ✎ */
  NOTE_UPDATED: "Đã cập nhật ghi chú",
  /** ✎ */
  DELETE_NOTE_TITLE: "Xoá ghi chú chăm sóc?",
  /** ✎ */
  DELETE_NOTE_BODY: "Ghi chú và ảnh kèm theo sẽ bị xoá khỏi dòng thời gian.",
  /** ✎ */
  NOTE_DELETED: "Đã xoá ghi chú",
  /** ✎ nút bỏ ảnh đang có của ghi chú */
  REMOVE_CURRENT_IMAGE: "Xoá ảnh",

  /** ✎ chỉ cho trình đọc màn hình */
  REMOVE_IMAGE: "Bỏ ảnh",
  /** ✎ chỉ cho trình đọc màn hình */
  PLANT_PHOTO: (name: string) => `Ảnh của ${name}`,
  /** ✎ chỉ cho trình đọc màn hình (khung chờ) */
  LOADING: "Đang tải",
}

const en: typeof vi = {
  PAGE_TITLE: "My plants",
  ADD: "Add plant",
  SAVE: "Save",
  CANCEL: "Cancel",
  LOAD_MORE: "Load more",
  LAST_DIAGNOSED: (date) => `Last diagnosed: ${date}`,
  EMPTY: "You haven't added any plants yet",
  DIAGNOSE_NOW: "Diagnose now",

  EDIT_TITLE: "Edit plant",
  NAME: "Name",
  CROP: "Crop",
  PLANTED_DATE: "Planting date",
  AVATAR: "Plant photo",
  NOTE: "Location or notes",
  REQUIRED: "Please enter a name and choose a crop",
  PLANTED_FUTURE: "Planting date can't be in the future",
  ADDED: "Plant added",
  UPDATED: "Plant updated",

  DIAGNOSE_AGAIN: "Diagnose again",
  UPDATE_STATUS: "Update status",
  ADD_NOTE: "Add note",
  EDIT: "Edit",
  DELETE: "Delete plant",
  DELETED: "Plant deleted",
  LAST_DIAGNOSED_LABEL: "Last diagnosed",
  CURRENT_DISEASE: "Current disease",
  TREATMENT: "Treatment",
  VIEW_DISEASE: "View disease details",
  REMINDERS: "Reminders",
  TIMELINE: "Timeline",
  CARE_NOTE: "Care note",
  STATUS_CHANGED: (label) => `Status updated: ${label}`,
  TIMELINE_EMPTY: "No activity yet.",
  BACK_TO_PLANTS: "Back to my plants",

  DELETE_TITLE: (name) => `Delete ${name}?`,
  DELETE_BODY:
    "This plant's diagnoses stay in your diagnosis history. Its care log and reminders will be deleted.",
  STATUS_SAVED: "Status updated",
  NOTE_CONTENT: "Note",
  NOTE_PLACEHOLDER: "First spray",
  NOTE_DATE: "Date",
  NOTE_IMAGE: "Photo (optional)",
  NOTE_REQUIRED: "Please enter a note",
  NOTE_DATE_FUTURE: "Date can't be in the future",
  NOTE_ADDED: "Note added",
  RECOVERED_TITLE: "Has the plant recovered?",
  RECOVERED_BODY: (name) =>
    `This diagnosis came back healthy. Mark ${name} as "Recovered"?`,
  RECOVERED: "Recovered",
  LATER: "Not now",

  SAVE_TO_PLANT: "Save to my plants",
  SAVE_TO_PLANT_SHORT: "Save to plant",
  SAVED_TO_PLANT: "Saved to plant profile",
  SAVED_TO_PLANT_NAMED: (name) => `Saved to ${name}`,
  CREATE_PLANT: "Create plant",
  NO_PLANTS: "You don't have any plants yet.",
  CROP_MISMATCH: (plantCrop, diagnosisCrop) =>
    `This plant is ${plantCrop}, which doesn't match the diagnosed crop (${diagnosisCrop}).`,
  DIAGNOSE_FOR: (name) => `Diagnosis for ${name}`,

  REMIND_ME: "Set reminder",
  REMINDER_TYPE: "Reminder type",
  REMINDER_DATE: "Date",
  REMINDER_TIME: "Time",
  REMINDER_NOTE: "Note (optional)",
  REMINDER_NOTE_PLACEHOLDER:
    "E.g. Spray copper fungicide, 20 ml per 8-liter tank",
  REMIND_AT_REQUIRED: "Please choose a date and time",
  REMIND_AT_PAST: "Reminder time must be in the future",
  REMINDER_SET: "Reminder set",
  NEXT_AT: (time) => `Next: ${time}`,
  EVERY: (n) => (n === 1 ? "every day" : `every ${n} days`),
  SUGGEST_TITLE: "Suggested reminders",
  SUGGEST: {
    WATERING: (n) =>
      n === 1 ? "Watering every day" : `Watering every ${n} days`,
    FERTILIZING: (n) =>
      n === 1 ? "Fertilizing every day" : `Fertilizing every ${n} days`,
  },
  CREATE_REMINDERS: "Create reminders",
  SKIP: "Skip",
  REMINDERS_CREATED: "Reminders created",

  SUGGEST_RECHECK: (n) =>
    n === 1 ? "Recheck the plant in 1 day" : `Recheck the plant in ${n} days`,
  RECHECK_PLACED: (time) => `Set automatically · ${time}`,
  RECHECK_TITLE: "Plant recheck reminder",
  DISEASE_CARE_TITLE: "While the plant is diseased",
  DISEASE_CARE:
    "Water at the base in the morning and keep the leaves dry. Avoid excess nitrogen fertilizer until the plant recovers.",
  GOT_IT: "Got it",

  ITEM_ACTIONS: (name) => `Options for ${name}`,
  EDIT_ITEM: "Edit",
  DELETE_ITEM: "Delete",
  EDIT_REMINDER: "Edit reminder",
  REMINDER_UPDATED: "Reminder updated",
  DELETE_REMINDER_TITLE: (title) => `Delete reminder "${title}"?`,
  DELETE_REMINDER_BODY:
    "This reminder will stop sending notifications. Notifications you already received are kept.",
  REMINDER_DELETED: "Reminder deleted",
  EDIT_NOTE: "Edit note",
  NOTE_UPDATED: "Note updated",
  DELETE_NOTE_TITLE: "Delete care note?",
  DELETE_NOTE_BODY: "The note and its photo will be removed from the timeline.",
  NOTE_DELETED: "Note deleted",
  REMOVE_CURRENT_IMAGE: "Remove photo",

  REMOVE_IMAGE: "Remove photo",
  PLANT_PHOTO: (name) => `Photo of ${name}`,
  LOADING: "Loading",
}

export const PLANTS_TEXT = { vi, en }

/** Nhãn lựa chọn "Cập nhật tình trạng" (Bảng 4.8; "Bị bệnh lại" ✎ OQ-85). */
export const MANUAL_STATUS_LABEL: Localized<Record<ManualStatus, string>> = {
  vi: {
    TREATING: "Đang điều trị",
    RECOVERED: "Đã khỏi",
    DISEASED: "Bị bệnh lại",
  },
  en: {
    TREATING: "Under treatment",
    RECOVERED: "Recovered",
    DISEASED: "Sick again",
  },
}

/**
 * Loại lịch nhắc trong ô chọn của "Đặt lịch nhắc" (✎ OQ-83), cùng câu với tiêu đề lịch nhắc ở
 * backend (`REMINDER_TITLES`, template_my_plants.md mục 1).
 */
export const REMINDER_TYPE_LABEL: Localized<Record<ReminderType, string>> = {
  vi: {
    WATERING: "Tưới nước",
    FERTILIZING: "Bón phân",
    TREATMENT: "Phun, bôi thuốc",
    RECHECK: "Kiểm tra lại cây",
    OTHER: "Việc khác",
  },
  en: {
    WATERING: "Watering",
    FERTILIZING: "Fertilizing",
    TREATMENT: "Spraying or treatment",
    RECHECK: "Recheck plant",
    OTHER: "Other task",
  },
}

/** Thứ tự loại trong ô chọn (trùng `USER_REMINDER_TYPES` ở backend). */
export const USER_REMINDER_TYPES: ReminderType[] = [
  "WATERING",
  "FERTILIZING",
  "TREATMENT",
  "RECHECK",
  "OTHER",
]

/** OQ-45: 10 cây mỗi lần. */
export const PLANTS_PAGE_SIZE = 10

const pad = (n: number) => String(n).padStart(2, "0")

/** `dd/MM/yyyy` theo giờ máy, từ ISO hoặc `yyyy-MM-dd`. */
export function formatDate(value: string): string {
  const d = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00`)
    : new Date(value)
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`
}

/** Hôm nay theo giờ máy, dạng `yyyy-MM-dd` (giá trị `max` của ô ngày). */
export function todayInput(now: Date = new Date()): string {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}
