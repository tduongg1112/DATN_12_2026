/*
 * Chữ của lớp thiết bị (`lib/device`): câu lỗi ảnh và máy ảnh. Hai bản `vi`, `en` cùng kiểu
 * (feature `i18n`, TD-40); code ở đây chạy ngoài React nên lấy bằng `pickText(DEVICE_TEXT)`
 * lúc báo lỗi, component lấy bằng `useText(DEVICE_TEXT)`. Bản tiếng Anh theo DS 9.1, Claude
 * dịch (OQ-80) ✎.
 */

const vi = {
  /** C4 UC02 4a, 5a1 (specs_diagnosis BR-04). */
  INVALID_IMAGE: "Chỉ hỗ trợ ảnh JPG, PNG, dung lượng tối đa 10 MB",
  /**
   * ✎ Lỗi kỹ thuật của `CameraError` (`message`), không hiện: màn máy ảnh rẽ nhánh theo `kind`
   * và hiện câu của `DIAGNOSIS_TEXT` (BR-05).
   */
  CAMERA_PERMISSION_DENIED: "Chưa được cấp quyền camera",
  /** ✎ Như trên. */
  CAMERA_NOT_FOUND: "Không tìm thấy camera",
  /** ✎ Như trên. */
  CAMERA_NOT_SUPPORTED: "Trình duyệt không hỗ trợ camera",
  /** ✎ Như trên. */
  CAMERA_NO_FRAME: "Chưa có khung hình từ camera",
  /** ✎ Như trên. */
  CAPTURE_FAILED: "Không chụp được ảnh",
}

const en: typeof vi = {
  INVALID_IMAGE: "Only JPG and PNG images up to 10 MB are supported",
  CAMERA_PERMISSION_DENIED: "Camera permission not granted",
  CAMERA_NOT_FOUND: "No camera found",
  CAMERA_NOT_SUPPORTED: "This browser doesn't support the camera",
  CAMERA_NO_FRAME: "No frame from the camera yet",
  CAPTURE_FAILED: "Couldn't take the photo",
}

export const DEVICE_TEXT = { vi, en }
