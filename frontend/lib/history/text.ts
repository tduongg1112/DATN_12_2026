import type { Localized } from "@/lib/i18n"

import type { HistoryGroup } from "./dates"

/**
 * Chữ giao diện của feature `history` (design_system/screens/history.md). Câu lấy từ C4 UC03 hoặc
 * specs được chép nguyên văn; câu đánh dấu ✎ do Claude soạn, Dương duyệt 23/11 (OQ-44).
 * Hai bản `vi`, `en` cùng kiểu (feature `i18n`, TD-40): component lấy bằng
 * `useText(HISTORY_TEXT)`. Bản tiếng Anh theo DS 9.1 (sentence case), Claude dịch (OQ-80).
 */
const vi = {
  /** Dock, C4 bước 1 */
  PAGE_TITLE: "Lịch sử tra cứu",
  /** ✎ */
  DETAIL_TITLE: "Chi tiết tra cứu",

  // S1
  /** ✎ */
  SELECT: "Chọn",
  /** ✎ */
  DONE: "Xong",
  /** ✎ nhãn ẩn của ô tìm */
  SEARCH_LABEL: "Tìm theo tên bệnh",
  /** ✎ (dùng lại câu của thư viện) */
  CLEAR_SEARCH: "Xoá nội dung tìm kiếm",
  ALL: "Tất cả",
  /** ✎ tên nhóm chip cho trình đọc màn hình */
  CROP_FILTER_LABEL: "Lọc theo loại cây",
  /** Chữ của chip sổ lọc loại cây (DS2-19, Dương đặt 27/11) */
  CHOOSE_CROP: "Chọn loại cây",
  /** ✎ tên nhóm chip cho trình đọc màn hình */
  RESULT_FILTER_LABEL: "Lọc theo dạng kết quả",
  /** ✎ */
  FROM_DATE: "Từ ngày",
  /** ✎ */
  TO_DATE: "Đến ngày",
  /** ✎ */
  DATE_RANGE_INVALID: "Ngày bắt đầu phải trước ngày kết thúc",
  /** ✎ */
  LOAD_MORE: "Xem thêm",
  /** ✎ tiêu đề cột bảng (U2, Dương duyệt 26/11) */
  COL_RESULT: "Kết quả",
  /** ✎ tiêu đề cột bảng (v2.1, DS2-27; đổi từ "Trạng thái"; Dương duyệt 30/11) */
  COL_RESULT_TYPE: "Dạng kết quả",
  /** ✎ tiêu đề cột bảng mới (v2.1, DS2-27; Dương duyệt 30/11) */
  COL_SEVERITY: "Mức độ nguy hại",
  /** ✎ tiêu đề ẩn của cột thao tác (v2.1, DS 7.10; Dương duyệt 30/11) */
  COL_ACTIONS: "Thao tác",
  /** ✎ mô tả page header S1: tổng theo bộ lọc hiện tại (v2.1, P9; Dương duyệt 30/11) */
  TOTAL: (n: string) => `${n} lượt tra cứu`,
  /** ✎ nhãn nút icon */
  DELETE_ONE: "Xoá lần tra cứu",
  /** ✎ */
  SELECTED: (n: number) => `Đã chọn ${n}`,
  /** ✎ */
  SELECT_ALL: "Chọn tất cả",
  /** C4 5d */
  DELETE: "Xoá",
  /** ✎ */
  SELECT_LIMIT: "Mỗi lần xoá được tối đa 100 lần tra cứu.",
  /** ✎ */
  DELETED: (n: number) => `Đã xoá ${n} lần tra cứu`,
  /** C4 8d */
  UNDO: "Hoàn tác",
  /** ✎ */
  RESTORED: (n: number) => `Đã khôi phục ${n} lần tra cứu`,
  /** C4 2.1, BR-10 */
  EMPTY: "Bạn chưa thực hiện chẩn đoán nào",
  /** C4 2.1, BR-10 */
  DIAGNOSE_NOW: "Chẩn đoán ngay",
  /** C4 4.1, BR-11 */
  NO_MATCH: "Không tìm thấy lần tra cứu phù hợp",
  /** C4 4.1, BR-11 */
  CLEAR_FILTERS: "Xoá bộ lọc",
  /** ✎ chữ cho trình đọc màn hình của khung chờ (P4: chuyển từ component vào đây) */
  LOADING: "Đang tải",

  // S2
  /** ✎ */
  PROCESSED_IMAGE: "Ảnh đã chỉnh",
  /** ✎ */
  ORIGINAL_IMAGE: "Ảnh gốc",
  /** ✎ */
  CROP: "Loại cây",
  /** ✎ */
  PLANT: "Tên cây",
  /** ✎ */
  TIME: "Thời gian tra cứu",
  /** ✎ */
  PATHOGEN_GROUP: "Nhóm tác nhân",
  /** ✎ */
  BACK_TO_HISTORY: "Về lịch sử tra cứu",

  // S3
  /** ✎ */
  CONFIRM_TITLE: (n: number) =>
    n === 1 ? "Xoá lần tra cứu này?" : `Xoá ${n} lần tra cứu?`,
  /** ✎ */
  CONFIRM_BODY:
    "Lần tra cứu sẽ bị xoá khỏi lịch sử. Bạn có thể hoàn tác ngay sau khi xoá.",
  /** ✎ C4 8d */
  CONFIRM_PLANT_NOTE:
    "Lần tra cứu đã gắn cây cũng được gỡ khỏi dòng thời gian của cây.",
  /** ✎ */
  CANCEL: "Huỷ",
}

/** "diagnosis" / "diagnoses" theo số lượng (bản tiếng Anh). */
const diagnoses = (n: number | string) =>
  `${n} ${String(n) === "1" ? "diagnosis" : "diagnoses"}`

const en: typeof vi = {
  PAGE_TITLE: "Diagnosis history",
  DETAIL_TITLE: "Diagnosis details",

  // S1
  SELECT: "Select",
  DONE: "Done",
  SEARCH_LABEL: "Search by disease name",
  CLEAR_SEARCH: "Clear search",
  ALL: "All",
  CROP_FILTER_LABEL: "Filter by crop",
  CHOOSE_CROP: "Select crop",
  RESULT_FILTER_LABEL: "Filter by result type",
  FROM_DATE: "From",
  TO_DATE: "To",
  DATE_RANGE_INVALID: "Start date must be before end date",
  LOAD_MORE: "Load more",
  COL_RESULT: "Result",
  COL_RESULT_TYPE: "Result type",
  COL_SEVERITY: "Severity",
  COL_ACTIONS: "Actions",
  TOTAL: (n) => diagnoses(n),
  DELETE_ONE: "Delete diagnosis",
  SELECTED: (n) => `${n} selected`,
  SELECT_ALL: "Select all",
  DELETE: "Delete",
  SELECT_LIMIT: "You can delete up to 100 diagnoses at a time.",
  DELETED: (n) => `Deleted ${diagnoses(n)}`,
  UNDO: "Undo",
  RESTORED: (n) => `Restored ${diagnoses(n)}`,
  EMPTY: "You haven't diagnosed any plants yet",
  DIAGNOSE_NOW: "Diagnose now",
  NO_MATCH: "No matching diagnoses found",
  CLEAR_FILTERS: "Clear filters",
  LOADING: "Loading",

  // S2
  PROCESSED_IMAGE: "Edited photo",
  ORIGINAL_IMAGE: "Original photo",
  CROP: "Crop",
  PLANT: "Plant name",
  TIME: "Diagnosed at",
  PATHOGEN_GROUP: "Pathogen group",
  BACK_TO_HISTORY: "Back to diagnosis history",

  // S3
  CONFIRM_TITLE: (n) =>
    n === 1 ? "Delete this diagnosis?" : `Delete ${n} diagnoses?`,
  CONFIRM_BODY:
    "The diagnosis will be removed from your history. You can undo right after deleting.",
  CONFIRM_PLANT_NOTE:
    "Diagnoses linked to a plant are also removed from that plant's timeline.",
  CANCEL: "Cancel",
}

export const HISTORY_TEXT = { vi, en }

/** C4 UC03 bước 2. */
export const HISTORY_GROUP_LABEL: Localized<Record<HistoryGroup, string>> = {
  vi: {
    today: "Hôm nay",
    week: "7 ngày qua",
    earlier: "Trước đó",
  },
  en: {
    today: "Today",
    week: "Last 7 days",
    earlier: "Earlier",
  },
}

/** Nút "Hoàn tác" hiện 5 giây (BR-08). */
export const UNDO_TIMEOUT_MS = 5000
/** TD-27: tối đa 100 lượt mỗi lần xoá. */
export const HISTORY_SELECT_MAX = 100
/** Cùng quy ước "Xem thêm" của thư viện (OQ-37). */
export const HISTORY_PAGE_SIZE = 20
