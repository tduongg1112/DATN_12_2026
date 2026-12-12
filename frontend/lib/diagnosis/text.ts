import type { Tone } from "@/components/ds/status-tag"
import type { Localized } from "@/lib/i18n/locale"
import type { ResultType } from "@/lib/types/diagnosis"

/**
 * Chữ giao diện của feature `diagnosis` (design_system/screens/diagnosis.md). Câu lấy từ specs
 * hoặc C4 được chép nguyên văn; câu đánh dấu ✎ do Claude soạn, Dương duyệt 22/11 (OQ-40).
 * Hai bản `vi`, `en` cùng kiểu (feature `i18n`, TD-40): component lấy bằng
 * `useText(DIAGNOSIS_TEXT)`, code ngoài React bằng `pickText(DIAGNOSIS_TEXT)`. Bản tiếng Anh
 * theo DS 9.1, Claude dịch (OQ-80) ✎.
 */
const vi = {
  PAGE_TITLE: "Chẩn đoán",

  // v2.1 (R2a; ✎ Dương duyệt 30/11 theo đề xuất review v2.1 mục 7)
  /** ✎ Mô tả page header S1 → S4. */
  STEPS_INTRO: "Làm lần lượt hai bước dưới đây để nhận kết quả.",
  /** ✎ Tag cạnh tiêu đề bước 1. */
  REQUIRED: "Bắt buộc",
  /** ✎ Mô tả bước 1 (căn cứ OQ-05). Bỏ vế "Bạn cần chọn trước khi tải ảnh." vì không khoá bước 2 (DS2-26 b). */
  CROP_HINT: "Chọn đúng loại cây giúp mô hình nhận diện chính xác hơn.",
  /** ✎ Góc phải header bước 1 khi đã chọn: "Đã chọn: {tên}". */
  SELECTED_PREFIX: "Đã chọn:",
  /** ✎ Tiêu đề bước 2. */
  UPLOAD_STEP_TITLE: "Tải ảnh lá cây",
  /** ✎ Mô tả card "Hướng dẫn chụp". */
  GUIDE_HINT: "Ảnh tốt giúp kết quả chính xác hơn.",
  /** ✎ Mô tả page header S5 và chi tiết tra cứu. */
  LOOKUP_AT: (time: string) => `Tra cứu lúc ${time}`,
  /** ✎ Card "Thông tin lượt tra cứu". */
  LOOKUP_INFO: "Thông tin lượt tra cứu",

  // S1
  /** ✎ */
  DROP_HINT: "Kéo ảnh vào đây hoặc",
  /** BR-01 */
  UPLOAD: "Tải ảnh lên",
  /** ✎ */
  FILE_RULES: "JPG, PNG, tối đa 10 MB",
  /** BR-01 */
  TAKE_PHOTO: "Chụp ảnh",
  /** ✎ */
  GUIDE_TITLE: "Hướng dẫn chụp",

  // S2
  /** ✎ */
  CLOSE_CAMERA: "Đóng máy ảnh",
  /** ✎ */
  FRAME_HINT: "Đặt một lá vào giữa khung",
  /** ✎ */
  SHUTTER: "Chụp",
  /** ✎ */
  CAMERA_STARTING: "Đang mở máy ảnh…",
  /** ✎ BR-05 */
  CAMERA_DENIED:
    "Cần quyền máy ảnh để chụp lá. Hãy cho phép dùng máy ảnh trong cài đặt trình duyệt, hoặc chọn Tải ảnh lên.",
  /** ✎ BR-05 */
  CAMERA_UNAVAILABLE:
    "Không mở được máy ảnh trên thiết bị này. Hãy chọn Tải ảnh lên.",
  CLOSE: "Đóng",

  // S3
  /** ✎ */
  EDIT_TITLE: "Chỉnh ảnh",
  ROTATE: "Xoay",
  /** ✎ */
  ZOOM: "Phóng to",
  BRIGHTNESS: "Độ sáng",
  CONTRAST: "Độ tương phản",
  /** BR-03 */
  RETAKE: "Chụp lại",
  /** ✎ Đổi ảnh khi người dùng tải ảnh từ thiết bị (không phải từ máy ảnh). */
  CHANGE_PHOTO: "Đổi ảnh",
  CROP_TITLE: "Loại cây",
  /** ✎ OQ-05 */
  CROP_REQUIRED: "Vui lòng chọn loại cây",
  /** ✎ OQ-112: mở `/diagnose?plantId=` của cây có loại cây đang tạm ẩn. */
  CROP_HIDDEN: "Loại cây này đang tạm ẩn, chưa chẩn đoán được.",
  /** C4 bước 8 */
  CONTINUE: "Tiếp tục",
  /** ✎ chỉ cho trình đọc màn hình */
  IMAGE_AREA: "Vùng ảnh. Kéo hoặc dùng phím mũi tên để dịch ảnh",
  /** ✎ Lỗi kỹ thuật khi xuất ảnh đã chỉnh (`exportEdited`), không hiện: màn S4 báo lỗi chung. */
  EXPORT_UNSUPPORTED: "Trình duyệt không hỗ trợ canvas",
  /** ✎ Như trên. */
  EXPORT_FAILED: "Không xuất được ảnh",

  // S4
  /** C4 bước 8 */
  ANALYZING: "Đang phân tích...",
  /** ✎ */
  ANALYZING_SLOW: "Vẫn đang phân tích, vui lòng chờ thêm một chút.",
  /** ✎ */
  CANCEL: "Huỷ",
  RETRY: "Thử lại",

  // S5
  /** ✎ */
  RESULT_TITLE: "Kết quả chẩn đoán",
  /** ✎ chỉ cho trình đọc màn hình */
  RESULT_IMAGE: "Ảnh lá đã gửi chẩn đoán",
  /** ✎ chỉ cho trình đọc màn hình (khung chờ kết quả, DS 7.15). */
  LOADING: "Đang tải",
  /** ✎ BR-20 */
  LIKELY: "Có khả năng là",
  /** ✎ */
  CONFIDENCE: "Độ tin cậy",
  /** ✎ */
  SYMPTOMS: "Triệu chứng",
  /** ✎ */
  TREATMENT: "Hướng xử lý",
  /** ✎ */
  OTHER_POSSIBILITIES: "Các khả năng khác",
  HEALTHY_TITLE: "Cây khoẻ mạnh",
  /** ✎ BR-16 */
  CARE_GUIDE: "Gợi ý chăm sóc phòng bệnh",
  /** BR-17 */
  UNCERTAIN_TITLE: "Chưa đủ chắc chắn để kết luận",
  /** ✎ BR-17 */
  REFERENCE_POSSIBILITIES: "Các khả năng để tham khảo",
  /** ✎ BR-17 */
  REFERENCE_ONLY: "Chỉ để tham khảo, chưa phải kết luận.",
  /** C4 12e */
  VIEW_DISEASE: "Xem chi tiết bệnh",
  /** ✎ */
  DIAGNOSE_AGAIN: "Chẩn đoán lại",
  /** ✎ BR-20 */
  DISCLAIMER: "Kết quả chỉ mang tính tham khảo.",
  /** ✎ BR-14 */
  SAVED_TO_HISTORY: "Kết quả đã được lưu vào Lịch sử tra cứu.",
  /** OQ-29 */
  NOT_FOUND: "Không tìm thấy dữ liệu",
  /** ✎ */
  GO_DIAGNOSE: "Chẩn đoán",
}

const en: typeof vi = {
  PAGE_TITLE: "Diagnosis",

  STEPS_INTRO: "Complete the two steps below to get your result.",
  REQUIRED: "Required",
  CROP_HINT:
    "Choosing the right crop helps the model recognize diseases more accurately.",
  SELECTED_PREFIX: "Selected:",
  UPLOAD_STEP_TITLE: "Upload a leaf photo",
  GUIDE_HINT: "Good photos give more accurate results.",
  LOOKUP_AT: (time) => `Diagnosed at ${time}`,
  LOOKUP_INFO: "Diagnosis details",

  DROP_HINT: "Drag a photo here or",
  UPLOAD: "Upload photo",
  FILE_RULES: "JPG, PNG, up to 10 MB",
  TAKE_PHOTO: "Take photo",
  GUIDE_TITLE: "Photo tips",

  CLOSE_CAMERA: "Close camera",
  FRAME_HINT: "Place one leaf in the middle of the frame",
  SHUTTER: "Capture",
  CAMERA_STARTING: "Opening camera…",
  CAMERA_DENIED:
    "Camera access is needed to photograph the leaf. Allow camera access in your browser settings, or choose Upload photo.",
  CAMERA_UNAVAILABLE:
    "The camera can't be opened on this device. Choose Upload photo instead.",
  CLOSE: "Close",

  EDIT_TITLE: "Edit photo",
  ROTATE: "Rotate",
  ZOOM: "Zoom",
  BRIGHTNESS: "Brightness",
  CONTRAST: "Contrast",
  RETAKE: "Retake",
  CHANGE_PHOTO: "Change photo",
  CROP_TITLE: "Crop",
  CROP_REQUIRED: "Please select a crop",
  CROP_HIDDEN: "This crop is currently hidden and cannot be diagnosed.",
  CONTINUE: "Continue",
  IMAGE_AREA: "Photo area. Drag or use the arrow keys to move the photo",
  EXPORT_UNSUPPORTED: "This browser doesn't support canvas",
  EXPORT_FAILED: "Couldn't export the photo",

  ANALYZING: "Analyzing...",
  ANALYZING_SLOW: "Still analyzing, please wait a little longer.",
  CANCEL: "Cancel",
  RETRY: "Try again",

  RESULT_TITLE: "Diagnosis result",
  RESULT_IMAGE: "Leaf photo submitted for diagnosis",
  LOADING: "Loading",
  LIKELY: "Likely",
  CONFIDENCE: "Confidence",
  SYMPTOMS: "Symptoms",
  TREATMENT: "Treatment",
  OTHER_POSSIBILITIES: "Other possibilities",
  HEALTHY_TITLE: "Healthy plant",
  CARE_GUIDE: "Care tips to prevent disease",
  UNCERTAIN_TITLE: "Not certain enough to conclude",
  REFERENCE_POSSIBILITIES: "Possibilities for reference",
  REFERENCE_ONLY: "For reference only, not a conclusion.",
  VIEW_DISEASE: "View disease details",
  DIAGNOSE_AGAIN: "Diagnose again",
  DISCLAIMER: "This result is for reference only.",
  SAVED_TO_HISTORY: "This result has been saved to Diagnosis history.",
  NOT_FOUND: "Not found",
  GO_DIAGNOSE: "Diagnose",
}

export const DIAGNOSIS_TEXT = { vi, en }

/** Kiểu một bản chữ của `DIAGNOSIS_TEXT`, cho hàm thuần nhận chữ qua tham số. */
export type DiagnosisText = typeof vi

interface CaptureTip {
  title: string
  description: string
}

/**
 * Hướng dẫn chụp ở S1 (FL DIAG-01). Tiêu đề ✎ (duyệt 22/11). `description` là **chữ tạm**
 * Claude soạn 26/11, Dương thay bản thật sau (`docs/_shared/real_data_needed.md` C6).
 */
export const CAPTURE_GUIDE: Localized<CaptureTip[]> = {
  vi: [
    {
      title: "Chụp một lá",
      description: "Chỉ để một lá trong khung, lá chiếm phần lớn ảnh.",
    },
    {
      title: "Ảnh rõ nét",
      description: "Giữ máy yên và lấy nét vào chỗ bị bệnh.",
    },
    {
      title: "Đủ sáng",
      description: "Chụp nơi có ánh sáng tự nhiên, tránh bóng đổ.",
    },
    {
      title: "Nền đơn giản",
      description: "Đặt lá trên nền trơn, ít chi tiết.",
    },
  ],
  en: [
    {
      title: "One leaf",
      description:
        "Keep only one leaf in the frame, filling most of the photo.",
    },
    {
      title: "Sharp photo",
      description: "Hold the camera steady and focus on the affected area.",
    },
    {
      title: "Good lighting",
      description: "Shoot in natural light and avoid shadows.",
    },
    {
      title: "Plain background",
      description: "Place the leaf on a plain, simple background.",
    },
  ],
}

/** Hướng dẫn chụp lại khi chưa chắc chắn (C4 12d, BR-17). ✎ */
export const RETAKE_TIPS: Localized<string[]> = {
  vi: ["Chụp gần lá hơn", "Chụp ở nơi đủ sáng", "Chỉ chụp một lá"],
  en: [
    "Move closer to the leaf",
    "Shoot in good light",
    "Photograph only one leaf",
  ],
}

/** Dạng kết quả bằng cả màu lẫn chữ. Tông ✎ (OQ-40), tên tone theo DS 2.4 (DS2-07). */
export const RESULT_STATUS_DISPLAY: Localized<
  Record<ResultType, { label: string; tone: Tone }>
> = {
  vi: {
    DISEASE: { label: "Phát hiện bệnh", tone: "danger" },
    HEALTHY: { label: "Cây khoẻ mạnh", tone: "success" },
    UNCERTAIN: { label: "Chưa xác định", tone: "warning" },
  },
  en: {
    DISEASE: { label: "Disease detected", tone: "danger" },
    HEALTHY: { label: "Healthy plant", tone: "success" },
    UNCERTAIN: { label: "Uncertain", tone: "warning" },
  },
}

/**
 * Độ tin cậy: xác suất × 100, số nguyên, không cách (DS 9.2). Làm tròn **xuống**, để lượt
 * dưới ngưỡng (vd 0,895 với ngưỡng 0,9, BR-12) không hiện "90%" trùng số với lượt đạt
 * ngưỡng. `1e-6` bù sai số dấu phẩy động (0,29 × 100 = 28,999…). Số nguyên 0–100 nên hai
 * ngôn ngữ viết như nhau.
 */
export function formatPercent(probability: number): string {
  return `${Math.floor(probability * 100 + 1e-6)}%`
}

const pad = (n: number) => String(n).padStart(2, "0")

/** Thời gian chẩn đoán dạng `HH:mm, dd/MM/yyyy`, giờ máy người dùng, cả hai ngôn ngữ (DS 9.2). */
export function formatDiagnosisTime(iso: string): string {
  const d = new Date(iso)
  return `${pad(d.getHours())}:${pad(d.getMinutes())}, ${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`
}

/** Các dòng không rỗng của văn bản nhiều dòng (triệu chứng, hướng xử lý). */
export function textLines(text: string | null): string[] {
  return (text ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
}
