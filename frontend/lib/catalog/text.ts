import type { Tone } from "@/components/ds/status-tag"
import { formatCount } from "@/lib/i18n/format"
import { LOCALES, type Localized } from "@/lib/i18n/locale"
import type { CropStatus, PublishStatus } from "@/lib/types/catalog"
import type { Severity } from "@/lib/types/domain"

/**
 * Chữ giao diện của feature `catalog` (design_system/screens/catalog.md). Câu lấy từ C4 (Bảng
 * 4.10) được chép nguyên văn; câu đánh dấu ✎ do Claude soạn, Dương duyệt 25/11 (OQ-60) và
 * 27/11 (U2).
 * Hai bản `vi`, `en` cùng kiểu (feature `i18n`, TD-40): component lấy bằng
 * `useText(CATALOG_TEXT)`. Bản tiếng Anh theo DS 9.1 (sentence case), Claude dịch (OQ-80); câu
 * trùng với lỗi backend (`catalog-messages.ts`) dùng đúng câu tiếng Anh của backend. Số đếm
 * định dạng theo ngôn ngữ của từng bản (DS 9.2).
 */
const vi = {
  // Điều hướng
  /** C4 bước 1 */
  DISEASES: "Danh mục bệnh",
  /** C4 1d */
  CROPS: "Danh mục loại cây",
  /** ✎ */
  LABELS: "Nhãn mô hình",
  /** ✎ v2.1 (Dương duyệt 30/11): mô tả page header S1, S4, S6; số ngăn nghìn bằng dấu chấm. */
  TOTAL_DISEASES: (n: number) => `${formatCount(n, "vi")} bệnh`,
  TOTAL_CROPS: (n: number) => `${formatCount(n, "vi")} loại cây`,
  TOTAL_CODES: (n: number) => `${formatCount(n, "vi")} mã lớp`,

  // Chung
  /** C4 bước 5 */
  SAVE: "Lưu",
  /** ✎ */
  CANCEL: "Huỷ",
  /** C4 3a */
  EDIT: "Chỉnh sửa",
  /** C4 6.1 */
  REQUIRED: "Vui lòng nhập đầy đủ thông tin bắt buộc",
  /** C4 5a */
  UPDATED: "Cập nhật thành công",
  /** ✎ */
  UNASSIGNED: "Chưa gán",
  /** ✎ */
  PREV_PAGE: "Trang trước",
  /** ✎ */
  NEXT_PAGE: "Trang sau",
  /** ✎ chỉ cho trình đọc màn hình */
  PAGINATION: "Phân trang",
  /** DS 7.10, Dương chốt hiện 27/11 */
  SHOWING: (from: number, to: number, total: number) =>
    `Hiển thị ${formatCount(from, "vi")}–${formatCount(to, "vi")} trên ${formatCount(total, "vi")}`,
  /** ✎ */
  RETRY: "Thử lại",
  /** OQ-29 */
  NOT_FOUND: "Không tìm thấy dữ liệu",
  ALL: "Tất cả",
  /** C4 3c */
  HIDE: "Ẩn",
  SHOW: "Hiện",

  // S1
  /** C4 bước 3 */
  ADD_DISEASE: "Thêm bệnh",
  /** OQ-38 */
  SEARCH: "Tìm theo tên bệnh",
  /** OQ-38 */
  CLEAR_SEARCH: "Xoá nội dung tìm kiếm",
  /** ✎ chỉ cho trình đọc màn hình */
  CROP_FILTER: "Lọc theo loại cây",
  /** Chữ của chip sổ lọc loại cây (DS2-19, Dương đặt 27/11) */
  CHOOSE_CROP: "Chọn loại cây",
  /** ✎ chỉ cho trình đọc màn hình */
  STATUS_FILTER: "Lọc theo trạng thái",
  COL_NAME: "Tên bệnh",
  COL_CROP: "Loại cây",
  COL_CLASS: "Mã lớp",
  COL_STATUS: "Trạng thái",
  COL_FEATURED: "Nổi bật",
  COL_UPDATED: "Ngày cập nhật",
  /** ✎ chỉ cho trình đọc màn hình */
  COL_ACTIONS: "Thao tác",
  /** ✎ */
  FEATURED: "Nổi bật",
  /** ✎ */
  EDIT_NAMED: (name: string) => `Chỉnh sửa ${name}`,
  /** ✎ */
  HIDE_NAMED: (name: string) => `Ẩn ${name}`,
  /** ✎ */
  SHOW_NAMED: (name: string) => `Hiện ${name}`,
  /** ✎ */
  DISEASE_HIDDEN: "Đã ẩn bệnh",
  /** ✎ */
  DISEASE_SHOWN: "Đã hiện bệnh",
  /** ✎ */
  NO_DISEASES: "Chưa có bệnh nào trong danh mục.",
  /** C4 UC05 4.1 */
  NO_MATCH: "Không tìm thấy bệnh phù hợp",

  // S2
  /** ✎ */
  EDIT_DISEASE: "Sửa bệnh",
  /** ✎ */
  GROUP_GENERAL: "Thông tin chung",
  /** ✎ */
  GROUP_CONTENT: "Nội dung hiển thị",
  /** C4 bước 4 */
  GROUP_IMAGES: "Ảnh minh hoạ",
  /** ✎ */
  GROUP_PUBLISH: "Xuất bản",
  /** C4 bước 4 */
  CROP: "Loại cây",
  NAME: "Tên bệnh",
  PATHOGEN: "Tác nhân gây bệnh",
  PATHOGEN_GROUP: "Nhóm tác nhân",
  CLASS_CODE: "Mã lớp mô hình",
  SEVERITY: "Mức độ nguy hại",
  /** BR-02 */
  SUMMARY: "Mô tả ngắn",
  SYMPTOMS: "Triệu chứng",
  CAUSES: "Nguyên nhân và điều kiện phát sinh",
  PREVENTION: "Biện pháp phòng ngừa",
  TREATMENT: "Biện pháp xử lý",
  /** BR-02 */
  RECHECK_DAYS: "Số ngày gợi ý kiểm tra lại",
  /** C4 bước 4 */
  FEATURED_FIELD: "Đánh dấu nổi bật",
  STATUS: "Trạng thái",
  /** ✎ */
  CROP_HIDDEN_SUFFIX: "(đang ẩn)",
  /** ✎ */
  CROP_LOCKED: "Không đổi được loại cây của bệnh đã gán mã lớp.",
  /** ✎ */
  PATHOGEN_HINT: "Ví dụ: nấm Phytophthora infestans",
  /** ✎ */
  ASSIGNED_TO_DISEASE: (name: string) => ` · đã gán cho ${name}`,
  /** ✎ */
  ASSIGNED_HEALTHY: (crop: string) => ` · khoẻ mạnh – ${crop}`,
  /** ✎ (ý C4 bước 4) */
  CLASS_CODE_HINT: "Chọn từ danh sách nhãn của mô hình đang dùng.",
  /** ✎ */
  COUNTER: (n: number, max: number) => `${n}/${max}`,
  /** ✎ */
  CONTENT_HINT:
    "Mỗi ý một dòng. Ba mục Mô tả ngắn, Triệu chứng, Biện pháp xử lý bắt buộc khi công khai.",
  /** ✎ */
  COVER: "Ảnh bìa",
  /** ✎ */
  CAPTION: "Chú thích",
  /** ✎ nhãn ô chú thích của ảnh thứ n (trước đây ghép "Chú thích" + số trong component) */
  CAPTION_N: (n: number) => `Chú thích ${n}`,
  /** ✎ chữ thay thế của ảnh chưa có chú thích (trước đây ghép trong component) */
  IMAGE_N: (n: number) => `Ảnh minh hoạ ${n}`,
  /** ✎ (trước đây ghép "Đưa lên trước" + số trong component) */
  MOVE_EARLIER: (n: number) => `Đưa lên trước ${n}`,
  /** ✎ (trước đây ghép "Đưa ra sau" + số trong component) */
  MOVE_LATER: (n: number) => `Đưa ra sau ${n}`,
  /** OQ-51 */
  REMOVE_IMAGE: "Bỏ ảnh",
  /** ✎ (trước đây ghép "Bỏ ảnh" + số trong component) */
  REMOVE_IMAGE_N: (n: number) => `Bỏ ảnh ${n}`,
  /** ✎ */
  MAX_IMAGES: "Tối đa 10 ảnh",
  /** ✎ */
  FEATURED_HINT: "Bệnh nổi bật được xếp trước trên trang chủ khi công khai.",
  /** ✎ */
  RECHECK_HINT:
    "Dùng để gợi ý nhắc kiểm tra lại khi người dùng lưu kết quả bệnh này vào cây.",
  /** C4 5b */
  PREVIEW: "Xem trước",
  /** C4 bước 7 */
  DISEASE_ADDED: "Thêm bệnh thành công",
  /** ✎ */
  DELETE_DISEASE: "Xoá bệnh",
  /** ✎ */
  DELETE_TITLE: (name: string) => `Xoá bệnh ${name}?`,
  /** ✎ */
  DELETE_BODY:
    "Bệnh, ảnh minh hoạ và mã lớp đã gán sẽ bị xoá. Không thể hoàn tác.",
  /** ✎ */
  DISEASE_DELETED: "Đã xoá bệnh",
  /** ✎ */
  BACK_TO_DISEASES: "Về danh mục bệnh",
  /** ✎ */
  CAPTION_TOO_LONG: "Chú thích tối đa 255 ký tự",
  /** ✎ */
  DAYS_RANGE: "Số ngày từ 1 đến 365",

  // S3
  /** ✎ */
  CLOSE_PREVIEW: "Đóng xem trước",
  /** ✎ */
  PREVIEW_NOTE:
    "Bản xem trước. Người dùng chỉ thấy trang này khi bệnh ở trạng thái Công khai.",

  // S4, S5
  /** ✎ */
  ADD_CROP: "Thêm loại cây",
  /** ✎ */
  EDIT_CROP: "Sửa loại cây",
  COL_CROP_NAME: "Tên",
  /** ✎ */
  COL_CODE: "Mã",
  COL_DISEASE_COUNT: "Số bệnh",
  COL_HEALTHY: "Mã lớp khoẻ mạnh",
  /** ✎ */
  HIDE_CROP_TITLE: (name: string) => `Ẩn loại cây ${name}?`,
  /** ✎ */
  HIDE_CROP_BODY: (n: number) =>
    `${formatCount(n, "vi")} bệnh đang công khai của loại cây này cũng sẽ bị ẩn. Người dùng sẽ không chọn được loại cây này khi chẩn đoán hoặc thêm cây.`,
  /** ✎ */
  HIDE_CROP: "Ẩn loại cây",
  /** ✎ */
  CROP_HIDDEN: "Đã ẩn loại cây",
  /** ✎ */
  CROP_SHOWN: "Đã hiện loại cây",
  /** ✎ */
  CROP_CODE: "Mã loại cây",
  /** ✎ */
  CROP_CODE_HINT:
    "Mã gửi cho mô hình AI, ví dụ TOMATO. Chỉ gồm chữ in hoa, số và dấu gạch dưới.",
  /** ✎ */
  CROP_CODE_FORMAT: "Mã loại cây chỉ gồm chữ in hoa, số và dấu gạch dưới",
  /** ✎ */
  CROP_NAME: "Tên loại cây",
  /** ✎ */
  CROP_IMAGE: "Ảnh loại cây",
  /** C4 3d */
  DESCRIPTION: "Mô tả",
  /** ERD-doc 4.2 */
  CARE_GUIDE: "Hướng dẫn chăm sóc",
  /** ✎ */
  CARE_GUIDE_HINT: 'Hiện ở kết quả chẩn đoán "Cây khoẻ mạnh".',
  /** ✎ */
  WATERING: "Chu kỳ tưới (ngày)",
  /** ✎ */
  FERTILIZING: "Chu kỳ bón phân (ngày)",
  /** ✎ */
  INTERVAL_HINT: "Dùng để gợi ý nhắc tưới, bón khi người dùng thêm cây.",
  /** OQ-17 */
  HEALTHY_CLASS_CODE: "Mã lớp khoẻ mạnh",
  /** ✎ */
  CROP_ADDED: "Thêm loại cây thành công",
  /** ✎ */
  BACK_TO_CROPS: "Về danh mục loại cây",

  // S6
  /** ✎ */
  MODEL_CODES: "Mã lớp của mô hình",
  /** ✎ (ý C4 sau Bảng 4.10) */
  MUST_ASSIGN:
    "Mọi mã lớp của mô hình, kể cả mã khoẻ mạnh của từng loại cây, phải được gán trước khi đưa mô hình vào dùng.",
  /** ✎ chỉ cho trình đọc màn hình */
  LABEL_FILTER: "Lọc mã lớp",
  /** ✎ */
  ASSIGNED_TO: "Gán cho",
  /** ✎ */
  HEALTHY_OF: (crop: string) => `Khoẻ mạnh – ${crop}`,
  /** ✎ */
  ASSIGNED: "Đã gán",
  /** ✎ */
  ADD_WITH_CODE: "Thêm bệnh với mã này",
  /** ✎ U2, duyệt 27/11 */
  ALL_ASSIGNED: "Mọi mã lớp đã được gán.",
  /** ✎ */
  HEALTHY_IN_CROP_FORM: "Mã khoẻ mạnh gán trong form loại cây.",
  /** ✎ */
  STALE_TITLE: "Không còn trong mô hình",
  /** ✎ */
  SYNC: "Cập nhật theo mô hình",
  /** ✎ */
  SYNC_TITLE: (n: number) =>
    `Ngừng dùng ${formatCount(n, "vi")} nhãn không còn trong mô hình?`,
  /** ✎ */
  SYNC_BODY: "Lịch sử chẩn đoán cũ vẫn giữ nguyên.",
  /** ✎ */
  SYNCED: (n: number) =>
    `Đã ngừng dùng ${formatCount(n, "vi")} nhãn không còn trong mô hình`,
  /** ✎ */
  AI_UNAVAILABLE:
    "Không lấy được danh sách nhãn của mô hình. Vui lòng thử lại sau.",
}

export type CatalogText = typeof vi

/** Số ít / số nhiều tiếng Anh cho câu có số đếm. */
const plural = (n: number, one: string, many: string) =>
  `${formatCount(n, "en")} ${n === 1 ? one : many}`

const en: CatalogText = {
  // Điều hướng
  DISEASES: "Disease catalog",
  CROPS: "Crop catalog",
  LABELS: "Model labels",
  TOTAL_DISEASES: (n) => plural(n, "disease", "diseases"),
  TOTAL_CROPS: (n) => plural(n, "crop", "crops"),
  TOTAL_CODES: (n) => plural(n, "class code", "class codes"),

  // Chung
  SAVE: "Save",
  CANCEL: "Cancel",
  EDIT: "Edit",
  /** Cùng câu với backend (`REQUIRED`). */
  REQUIRED: "Please fill in all required fields",
  UPDATED: "Updated successfully",
  UNASSIGNED: "Unassigned",
  PREV_PAGE: "Previous page",
  NEXT_PAGE: "Next page",
  PAGINATION: "Pagination",
  SHOWING: (from, to, total) =>
    `Showing ${formatCount(from, "en")}–${formatCount(to, "en")} of ${formatCount(total, "en")}`,
  RETRY: "Try again",
  /** Cùng câu với backend (`NOT_FOUND`). */
  NOT_FOUND: "Not found",
  ALL: "All",
  HIDE: "Hide",
  SHOW: "Show",

  // S1
  ADD_DISEASE: "Add disease",
  SEARCH: "Search by disease name",
  CLEAR_SEARCH: "Clear search",
  CROP_FILTER: "Filter by crop",
  CHOOSE_CROP: "Select crop",
  STATUS_FILTER: "Filter by status",
  COL_NAME: "Disease name",
  COL_CROP: "Crop",
  COL_CLASS: "Class code",
  COL_STATUS: "Status",
  COL_FEATURED: "Featured",
  COL_UPDATED: "Last updated",
  COL_ACTIONS: "Actions",
  FEATURED: "Featured",
  EDIT_NAMED: (name) => `Edit ${name}`,
  HIDE_NAMED: (name) => `Hide ${name}`,
  SHOW_NAMED: (name) => `Show ${name}`,
  DISEASE_HIDDEN: "Disease hidden",
  DISEASE_SHOWN: "Disease shown",
  NO_DISEASES: "No diseases in the catalog yet.",
  NO_MATCH: "No matching diseases found",

  // S2
  EDIT_DISEASE: "Edit disease",
  GROUP_GENERAL: "General information",
  GROUP_CONTENT: "Displayed content",
  GROUP_IMAGES: "Images",
  GROUP_PUBLISH: "Publishing",
  CROP: "Crop",
  NAME: "Disease name",
  PATHOGEN: "Pathogen",
  PATHOGEN_GROUP: "Pathogen group",
  CLASS_CODE: "Model class code",
  SEVERITY: "Severity",
  SUMMARY: "Short description",
  SYMPTOMS: "Symptoms",
  CAUSES: "Causes and favorable conditions",
  PREVENTION: "Prevention",
  TREATMENT: "Treatment",
  RECHECK_DAYS: "Suggested recheck interval (days)",
  FEATURED_FIELD: "Mark as featured",
  STATUS: "Status",
  CROP_HIDDEN_SUFFIX: "(hidden)",
  /** Cùng ý câu backend (`CROP_LOCKED`). */
  CROP_LOCKED: "You can't change the crop of a disease that has a class code.",
  PATHOGEN_HINT: "E.g. the fungus Phytophthora infestans",
  ASSIGNED_TO_DISEASE: (name) => ` · assigned to ${name}`,
  ASSIGNED_HEALTHY: (crop) => ` · healthy – ${crop}`,
  CLASS_CODE_HINT: "Choose from the label list of the current model.",
  COUNTER: (n, max) => `${n}/${max}`,
  CONTENT_HINT:
    "One point per line. Short description, Symptoms, and Treatment are required to publish.",
  COVER: "Cover",
  CAPTION: "Caption",
  CAPTION_N: (n) => `Caption for image ${n}`,
  IMAGE_N: (n) => `Image ${n}`,
  MOVE_EARLIER: (n) => `Move image ${n} earlier`,
  MOVE_LATER: (n) => `Move image ${n} later`,
  REMOVE_IMAGE: "Remove image",
  REMOVE_IMAGE_N: (n) => `Remove image ${n}`,
  /** Cùng câu với backend (`TOO_MANY_IMAGES`). */
  MAX_IMAGES: "Up to 10 images",
  FEATURED_HINT:
    "Featured diseases appear first on the home page once published.",
  RECHECK_HINT:
    "Used to suggest a recheck reminder when a user saves this disease result to a plant.",
  PREVIEW: "Preview",
  DISEASE_ADDED: "Disease added",
  DELETE_DISEASE: "Delete disease",
  DELETE_TITLE: (name) => `Delete ${name}?`,
  DELETE_BODY:
    "The disease, its images, and its assigned class code will be deleted. This can't be undone.",
  DISEASE_DELETED: "Disease deleted",
  BACK_TO_DISEASES: "Back to disease catalog",
  /** Cùng câu với backend (`CAPTION_TOO_LONG`). */
  CAPTION_TOO_LONG: "Caption can be up to 255 characters",
  /** Cùng câu với backend (`DAYS_RANGE`). */
  DAYS_RANGE: "Days must be between 1 and 365",

  // S3
  CLOSE_PREVIEW: "Close preview",
  PREVIEW_NOTE:
    "This is a preview. Users see this page only when the disease is Published.",

  // S4, S5
  ADD_CROP: "Add crop",
  EDIT_CROP: "Edit crop",
  COL_CROP_NAME: "Name",
  COL_CODE: "Code",
  COL_DISEASE_COUNT: "Diseases",
  COL_HEALTHY: "Healthy class code",
  HIDE_CROP_TITLE: (name) => `Hide ${name}?`,
  HIDE_CROP_BODY: (n) =>
    `${plural(n, "published disease", "published diseases")} of this crop will also be hidden. Users won't be able to select this crop when diagnosing or adding a plant.`,
  HIDE_CROP: "Hide crop",
  CROP_HIDDEN: "Crop hidden",
  CROP_SHOWN: "Crop shown",
  CROP_CODE: "Crop code",
  CROP_CODE_HINT:
    "Code sent to the AI model, e.g. TOMATO. Uppercase letters, numbers, and underscores only.",
  /** Cùng câu với backend (`CROP_CODE_FORMAT`). */
  CROP_CODE_FORMAT:
    "Crop code can only contain uppercase letters, numbers, and underscores",
  CROP_NAME: "Crop name",
  CROP_IMAGE: "Crop image",
  DESCRIPTION: "Description",
  CARE_GUIDE: "Care guide",
  CARE_GUIDE_HINT: 'Shown in the "Healthy plant" diagnosis result.',
  WATERING: "Watering interval (days)",
  FERTILIZING: "Fertilizing interval (days)",
  INTERVAL_HINT:
    "Used to suggest watering and fertilizing reminders when a user adds a plant.",
  HEALTHY_CLASS_CODE: "Healthy class code",
  CROP_ADDED: "Crop added",
  BACK_TO_CROPS: "Back to crop catalog",

  // S6
  MODEL_CODES: "Model class codes",
  MUST_ASSIGN:
    "Every model class code, including each crop's healthy code, must be assigned before the model goes live.",
  LABEL_FILTER: "Filter class codes",
  ASSIGNED_TO: "Assigned to",
  HEALTHY_OF: (crop) => `Healthy – ${crop}`,
  ASSIGNED: "Assigned",
  ADD_WITH_CODE: "Add disease with this code",
  ALL_ASSIGNED: "All class codes are assigned.",
  HEALTHY_IN_CROP_FORM: "Healthy codes are assigned in the crop form.",
  STALE_TITLE: "No longer in the model",
  SYNC: "Sync with model",
  SYNC_TITLE: (n) =>
    `Stop using ${plural(n, "label", "labels")} that ${n === 1 ? "is" : "are"} no longer in the model?`,
  SYNC_BODY: "Existing diagnosis history stays unchanged.",
  SYNCED: (n) =>
    `Stopped using ${plural(n, "label", "labels")} that ${n === 1 ? "is" : "are"} no longer in the model`,
  /** Cùng câu với backend (`AI_LABELS_UNAVAILABLE`). */
  AI_UNAVAILABLE:
    "Couldn't load the model's label list. Please try again later.",
}

export const CATALOG_TEXT: Localized<CatalogText> = { vi, en }

/**
 * Câu C4 6.1 ở mọi ngôn ngữ. Form chỉ báo câu này một lần trên nhóm nút, không lặp dưới trường;
 * so với cả hai bản để lỗi đặt trước khi đổi ngôn ngữ vẫn nhận ra.
 */
export function isRequiredMessage(message: string | undefined): boolean {
  return LOCALES.some((locale) => CATALOG_TEXT[locale].REQUIRED === message)
}

/**
 * Chữ và tông của trạng thái bệnh (✎ tông, OQ-60; tên tone theo DS2-07). Tone giống nhau ở hai
 * bản.
 */
export const PUBLISH_STATUS_DISPLAY: Localized<
  Record<PublishStatus, { label: string; tone: Tone }>
> = {
  vi: {
    DRAFT: { label: "Nháp", tone: "info" },
    PUBLISHED: { label: "Công khai", tone: "success" },
    HIDDEN: { label: "Ẩn", tone: "warning" },
  },
  en: {
    DRAFT: { label: "Draft", tone: "info" },
    PUBLISHED: { label: "Published", tone: "success" },
    HIDDEN: { label: "Hidden", tone: "warning" },
  },
}

/** Trạng thái loại cây: "Hiển thị" (ERD-doc 4.2) ✎, "Ẩn". Tone giống nhau ở hai bản. */
export const CROP_STATUS_DISPLAY: Localized<
  Record<CropStatus, { label: string; tone: Tone }>
> = {
  vi: {
    ACTIVE: { label: "Hiển thị", tone: "success" },
    HIDDEN: { label: "Ẩn", tone: "warning" },
  },
  en: {
    ACTIVE: { label: "Visible", tone: "success" },
    HIDDEN: { label: "Hidden", tone: "warning" },
  },
}

/** Chip mức độ nguy hại trong form (C4: Thấp, Trung bình, Cao). */
export const SEVERITY_CHOICE: Localized<Record<Severity, string>> = {
  vi: {
    LOW: "Thấp",
    MEDIUM: "Trung bình",
    HIGH: "Cao",
  },
  en: {
    LOW: "Low",
    MEDIUM: "Medium",
    HIGH: "High",
  },
}

/** OQ-60. */
export const CATALOG_PAGE_SIZE = 20
export const MAX_DISEASE_IMAGES = 10
export const LIMITS = {
  diseaseName: 150,
  pathogen: 150,
  summary: 500,
  content: 5000,
  caption: 255,
  classCode: 100,
  cropCode: 30,
  cropName: 100,
  description: 2000,
} as const
export const CROP_CODE_PATTERN = /^[A-Z][A-Z0-9_]{1,29}$/

/** Số ngày hợp lệ 1–365 hoặc để trống (OQ-60). */
export function isValidDays(value: string): boolean {
  const v = value.trim()
  if (!v) return true
  if (!/^\d{1,3}$/.test(v)) return false
  const n = Number(v)
  return n >= 1 && n <= 365
}

const pad = (n: number) => String(n).padStart(2, "0")

/** `dd/MM/yyyy` theo giờ máy (giống nhau ở hai ngôn ngữ, DS 9.2). */
export function formatDate(iso: string): string {
  const d = new Date(iso)
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`
}
