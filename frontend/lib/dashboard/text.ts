/**
 * Chữ giao diện của feature `dashboard` (design_system/screens/dashboard.md). Tên chỉ số lấy
 * từ C4 Bảng 4.12; câu ✎ do Claude soạn, Dương duyệt 30/11 (OQ-65). Hai bản `vi`, `en` cùng
 * kiểu (feature `i18n`, P4); bản tiếng Anh theo DS 9.1, Claude dịch (OQ-80). Component lấy bằng
 * `useText(DASHBOARD_TEXT)`.
 *
 * Số trong câu (`COUNT_UNIT`, `PREVIOUS`) định dạng theo đúng ngôn ngữ của bản chữ (DS 9.2,
 * DS2-30): `1.234` ở bản `vi`, `1,234` ở bản `en`. Số đứng riêng do component định dạng qua
 * `lib/i18n/format.ts` với `locale` từ `useLocale()`.
 */

import { formatCount } from "@/lib/i18n/format"

/** Cỡ trang chi tiết chỉ số (OQ-65). */
export const DASHBOARD_PAGE_SIZE = 20

const vi = {
  PAGE_TITLE: "Dashboard",
  /** ✎ mới (30/11): tên nhóm cho trình đọc màn hình của `Segmented` khoảng thời gian. */
  RANGE_LABEL: "Khoảng thời gian",
  RANGE_7: "7 ngày",
  RANGE_30: "30 ngày",
  RANGE_90: "90 ngày",
  RANGE_CUSTOM: "Tuỳ chọn",
  FROM_DATE: "Từ ngày",
  TO_DATE: "Đến ngày",
  DATE_ORDER: "Ngày bắt đầu phải trước ngày kết thúc",
  DATE_TOO_LONG: "Khoảng thời gian tối đa 366 ngày",
  RANGE_SUMMARY: (from: string, to: string) => `Từ ${from} đến ${to}`,

  /** Tiêu đề 4 nhóm của S1 (v2.1, Dương duyệt 30/11 theo review v2.1 mục 7). */
  GROUP_OVERVIEW: "Tổng quan",
  GROUP_ACTIVITY: "Hoạt động chẩn đoán",
  GROUP_CROP_MODEL: "Loại cây và mô hình",
  GROUP_DISEASES: "Bệnh và danh mục",

  /** Đơn vị cạnh số tổng (KPI, tâm biểu đồ tròn); nhận số để bản tiếng Anh chia số ít/nhiều. */
  UNIT: ((): string => "lượt") as (n: number) => string,
  COUNT_UNIT: (n: number) => `${formatCount(n, "vi")} lượt`,
  SEE_DETAILS: "Xem chi tiết",
  DIAGNOSES: "Số lượt chẩn đoán",
  NEW_USERS: "Người dùng mới",
  ACTIVE_USERS: "Người dùng hoạt động",
  AVG_CONFIDENCE: "Độ tin cậy trung bình",
  TREND_UP: (n: string) => `+${n}% so với kỳ trước`,
  TREND_DOWN: (n: string) => `−${n}% so với kỳ trước`,
  TREND_SAME: (n: string) => `${n}% so với kỳ trước`,
  PREVIOUS: (n: number) => `Kỳ trước: ${formatCount(n, "vi")}`,
  RESULT_RATIO: "Tỷ lệ dạng kết quả",
  BY_CROP: "Phân bố theo loại cây",
  CROP_DIAGNOSES: (crop: string) => `Xem các lượt của ${crop}`,
  MODEL_QUALITY: "Chất lượng mô hình",
  UNCERTAIN_RATE: 'Tỷ lệ "Chưa xác định"',
  AVG_RESPONSE: "Thời gian phản hồi trung bình",
  SECONDS: "giây",
  MODEL_VERSION: "Phiên bản mô hình",
  TOP_DISEASES: "Bệnh phát hiện nhiều nhất",
  RANK: "Hạng",
  DISEASE_NAME: "Tên bệnh",
  CROP: "Loại cây",
  COUNT: "Số lượt",
  PUBLISHED: "Số bệnh đang công khai",
  PUBLISHED_NOTE: "Theo danh mục hiện tại",
  DISEASE_COUNT: "Số bệnh",
  TOTAL: "Tổng",
  EMPTY: "Chưa có dữ liệu trong khoảng thời gian này",
  /**
   * ✎ mới (30/11, sau review): card "Bệnh phát hiện nhiều nhất" khi khoảng có lượt nhưng
   * không có lượt "Phát hiện bệnh" (câu `EMPTY` sẽ sai vì khoảng vẫn có dữ liệu).
   */
  NO_DISEASE: "Chưa có lượt phát hiện bệnh trong khoảng thời gian này",
  /** ✎ mới (30/11): tiêu đề cột ngày của bảng số liệu ẩn (trình đọc màn hình) của biểu đồ đường. */
  DAY: "Ngày",
  NO_VALUE: "—",
  /** Cột phần trăm của bảng số liệu ẩn của biểu đồ tròn (ký hiệu, giống nhau ở hai ngôn ngữ). */
  SHARE: "%",
  LOADING: "Đang tải",

  // S2
  DIAGNOSES_TITLE: "Lượt chẩn đoán",
  UNCERTAIN_TITLE: 'Lượt "Chưa xác định"',
  PERIOD: (from: string, to: string) => `${from} – ${to}`,
  PREDICTED: (name: string) => `Mô hình dự đoán: ${name}`,
  DELETED: "Người dùng đã xoá lượt này",
  IMAGE_DIALOG: "Ảnh đã gửi chẩn đoán",
  COL_RESULT: "Kết quả",
  /** v2.1 (DS2-27): đổi từ "Trạng thái" thành "Dạng kết quả" như `history` (chữ đã duyệt). */
  COL_RESULT_TYPE: "Dạng kết quả",
  COL_TIME: "Thời gian",
  COL_CONFIDENCE: "Độ tin cậy",
  PAGINATION: "Phân trang",
  PREV_PAGE: "Trang trước",
  NEXT_PAGE: "Trang sau",
}

/** ✎ Bản tiếng Anh (Claude dịch 01/12, OQ-80; chờ Dương duyệt cùng P4). */
const en: typeof vi = {
  PAGE_TITLE: "Dashboard",
  RANGE_LABEL: "Date range",
  RANGE_7: "7 days",
  RANGE_30: "30 days",
  RANGE_90: "90 days",
  RANGE_CUSTOM: "Custom",
  FROM_DATE: "From",
  TO_DATE: "To",
  DATE_ORDER: "Start date must be before end date",
  DATE_TOO_LONG: "Date range can't exceed 366 days",
  RANGE_SUMMARY: (from, to) => `From ${from} to ${to}`,

  GROUP_OVERVIEW: "Overview",
  GROUP_ACTIVITY: "Diagnosis activity",
  GROUP_CROP_MODEL: "Crops and model",
  GROUP_DISEASES: "Diseases and catalog",

  UNIT: (n) => (n === 1 ? "diagnosis" : "diagnoses"),
  COUNT_UNIT: (n) =>
    `${formatCount(n, "en")} ${n === 1 ? "diagnosis" : "diagnoses"}`,
  SEE_DETAILS: "View details",
  DIAGNOSES: "Diagnoses",
  NEW_USERS: "New users",
  ACTIVE_USERS: "Active users",
  AVG_CONFIDENCE: "Average confidence",
  TREND_UP: (n) => `+${n}% vs. previous period`,
  TREND_DOWN: (n) => `−${n}% vs. previous period`,
  TREND_SAME: (n) => `${n}% vs. previous period`,
  PREVIOUS: (n) => `Previous period: ${formatCount(n, "en")}`,
  RESULT_RATIO: "Result type breakdown",
  BY_CROP: "Distribution by crop",
  CROP_DIAGNOSES: (crop) => `View diagnoses for ${crop}`,
  MODEL_QUALITY: "Model quality",
  UNCERTAIN_RATE: '"Uncertain" rate',
  AVG_RESPONSE: "Average response time",
  SECONDS: "s",
  MODEL_VERSION: "Model version",
  TOP_DISEASES: "Most detected diseases",
  RANK: "Rank",
  DISEASE_NAME: "Disease",
  CROP: "Crop",
  COUNT: "Diagnoses",
  PUBLISHED: "Published diseases",
  PUBLISHED_NOTE: "Based on the current catalog",
  DISEASE_COUNT: "Diseases",
  TOTAL: "Total",
  EMPTY: "No data for this date range",
  NO_DISEASE: "No diseases detected in this date range",
  DAY: "Date",
  NO_VALUE: "—",
  SHARE: "%",
  LOADING: "Loading",

  // S2
  DIAGNOSES_TITLE: "Diagnoses",
  UNCERTAIN_TITLE: '"Uncertain" diagnoses',
  PERIOD: (from, to) => `${from} – ${to}`,
  PREDICTED: (name) => `Model prediction: ${name}`,
  DELETED: "Deleted by the user",
  IMAGE_DIALOG: "Photo submitted for diagnosis",
  COL_RESULT: "Result",
  COL_RESULT_TYPE: "Result type",
  COL_TIME: "Time",
  COL_CONFIDENCE: "Confidence",
  PAGINATION: "Pagination",
  PREV_PAGE: "Previous page",
  NEXT_PAGE: "Next page",
}

export const DASHBOARD_TEXT = { vi, en }

/** Bản chữ của dashboard theo một ngôn ngữ (tham số cho hàm thuần dựng từ chữ). */
export type DashboardText = typeof vi
