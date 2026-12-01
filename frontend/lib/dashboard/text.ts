/**
 * Chữ giao diện của feature `dashboard` (design_system/screens/dashboard.md). Tên chỉ số lấy
 * từ C4 Bảng 4.12; câu ✎ do Claude soạn, Dương duyệt 30/11 (OQ-65).
 */

import {
  formatCount as i18nCount,
  formatDecimal as i18nDecimal,
  formatRate as i18nRate,
} from "@/lib/i18n/format"

/** Cỡ trang chi tiết chỉ số (OQ-65). */
export const DASHBOARD_PAGE_SIZE = 20

/*
 * Định dạng số theo ngôn ngữ đang dùng (DS 9.2, DS2-30): gọi `lib/i18n/format.ts`, giữ tên hàm
 * cũ cho các màn dashboard.
 */

/** Số đếm có ngăn nghìn: `1.234` (vi), `1,234` (en). */
export function formatCount(n: number): string {
  return i18nCount(n)
}

/** Số 1 chữ số thập phân: `12,5` (vi), `12.5` (en). */
export function formatDecimal(n: number): string {
  return i18nDecimal(n, 1)
}

/** Tỷ lệ 0..1 thành phần trăm 1 chữ số: `12,5%` (vi), `12.5%` (en). */
export function formatRate(rate: number): string {
  return i18nRate(rate, 1)
}

export const DASHBOARD_TEXT = {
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

  UNIT: "lượt",
  COUNT_UNIT: (n: number) => `${formatCount(n)} lượt`,
  SEE_DETAILS: "Xem chi tiết",
  DIAGNOSES: "Số lượt chẩn đoán",
  NEW_USERS: "Người dùng mới",
  ACTIVE_USERS: "Người dùng hoạt động",
  AVG_CONFIDENCE: "Độ tin cậy trung bình",
  TREND_UP: (n: string) => `+${n}% so với kỳ trước`,
  TREND_DOWN: (n: string) => `−${n}% so với kỳ trước`,
  TREND_SAME: (n: string) => `${n}% so với kỳ trước`,
  PREVIOUS: (n: number) => `Kỳ trước: ${formatCount(n)}`,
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
} as const
