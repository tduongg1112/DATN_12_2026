import { HttpStatus } from '@nestjs/common';
import { AppException } from '../../common/exceptions/app.exception.js';
import { DEFAULT_ERRORS } from '../../common/exceptions/default-errors.js';
import { registerMessages } from '../../common/i18n/messages.js';

/**
 * Câu thông báo của docs/my_plants/api_my_plants.md. Câu C4 chép nguyên văn; câu ✎ do
 * Claude soạn, Dương duyệt 23/11 (OQ-51).
 */
export const PLANT_MESSAGES = {
  /** C4 UC04 6.1, BR-02 */
  NAME_AND_CROP_REQUIRED: 'Vui lòng nhập tên gọi và chọn loại cây',
  /** ✎ */
  NAME_TOO_LONG: 'Tên gọi tối đa 100 ký tự',
  /** ✎ */
  NOTE_TOO_LONG: 'Vị trí hoặc ghi chú tối đa 255 ký tự',
  /** ✎ */
  PLANTED_DATE_FUTURE: 'Ngày trồng không được sau hôm nay',
  /** ✎ */
  CONTENT_REQUIRED: 'Vui lòng nhập nội dung ghi chú',
  /** ✎ */
  CONTENT_TOO_LONG: 'Nội dung tối đa 1000 ký tự',
  /** ✎ */
  ACTION_DATE_FUTURE: 'Ngày thực hiện không được sau hôm nay',
  /** ✎ */
  STATUS_NOT_ALLOWED: 'Không thể chuyển sang tình trạng này',
  /** ✎ */
  DIAGNOSIS_ALREADY_LINKED: 'Lần tra cứu này đã được lưu vào hồ sơ cây',
  /** ✎ OQ-83 */
  REMINDER_TYPE_REQUIRED: 'Vui lòng chọn loại lịch nhắc',
  /** ✎ OQ-83 */
  REMIND_AT_REQUIRED: 'Vui lòng chọn ngày và giờ nhắc',
  /** ✎ OQ-83 */
  REMIND_AT_PAST: 'Thời gian nhắc phải sau thời điểm hiện tại',
  /** ✎ OQ-83 */
  REMIND_AT_TOO_FAR: 'Chỉ đặt được lịch nhắc trong vòng 365 ngày tới',
  /** ✎ OQ-83 */
  REMINDER_NOTE_TOO_LONG: 'Ghi chú tối đa 500 ký tự',
  /** OQ-29 */
  NOT_FOUND: DEFAULT_ERRORS[HttpStatus.NOT_FOUND].message,
} as const;

/** Bản tiếng Anh (TD-40, OQ-80): Claude dịch từ bản tiếng Việt, Dương cho làm 01/12. */
registerMessages(PLANT_MESSAGES, {
  NAME_AND_CROP_REQUIRED: 'Please enter a name and choose a crop',
  NAME_TOO_LONG: 'Name can be up to 100 characters',
  NOTE_TOO_LONG: 'Location or note can be up to 255 characters',
  PLANTED_DATE_FUTURE: "Planting date can't be in the future",
  CONTENT_REQUIRED: 'Please enter a note',
  CONTENT_TOO_LONG: 'Content can be up to 1000 characters',
  ACTION_DATE_FUTURE: "Date can't be in the future",
  STATUS_NOT_ALLOWED: "Can't change to this status",
  DIAGNOSIS_ALREADY_LINKED:
    'This diagnosis is already saved to a plant profile',
  REMINDER_TYPE_REQUIRED: 'Please choose a reminder type',
  REMIND_AT_REQUIRED: 'Please choose a date and time',
  REMIND_AT_PAST: 'Reminder time must be in the future',
  REMIND_AT_TOO_FAR: 'Reminders can be set up to 365 days ahead',
  REMINDER_NOTE_TOO_LONG: 'Note can be up to 500 characters',
  NOT_FOUND: 'Not found',
});

/** 404 PLANT_NOT_FOUND: không có hoặc của người khác (BR-13). */
export function plantNotFound(): AppException {
  return new AppException(
    HttpStatus.NOT_FOUND,
    'PLANT_NOT_FOUND',
    PLANT_MESSAGES.NOT_FOUND,
  );
}

/** 404 REMINDER_NOT_FOUND (R3, R4): không có, đã tắt, hoặc không thuộc cây này. */
export function reminderNotFound(): AppException {
  return new AppException(
    HttpStatus.NOT_FOUND,
    'REMINDER_NOT_FOUND',
    PLANT_MESSAGES.NOT_FOUND,
  );
}

/** 404 PLANT_LOG_NOT_FOUND (P8, P9): không có ghi chú chăm sóc này trong cây (mốc tình trạng không sửa, xoá được). */
export function plantLogNotFound(): AppException {
  return new AppException(
    HttpStatus.NOT_FOUND,
    'PLANT_LOG_NOT_FOUND',
    PLANT_MESSAGES.NOT_FOUND,
  );
}

/** 400 CROP_NOT_FOUND: loại cây không có hoặc đang ẩn (BR-02). */
export function plantCropNotFound(): AppException {
  return new AppException(
    HttpStatus.BAD_REQUEST,
    'CROP_NOT_FOUND',
    PLANT_MESSAGES.NAME_AND_CROP_REQUIRED,
    [{ field: 'cropId', message: PLANT_MESSAGES.NAME_AND_CROP_REQUIRED }],
  );
}

/** 400 PLANT_STATUS_NOT_ALLOWED (OQ-47). */
export function statusNotAllowed(): AppException {
  return new AppException(
    HttpStatus.BAD_REQUEST,
    'PLANT_STATUS_NOT_ALLOWED',
    PLANT_MESSAGES.STATUS_NOT_ALLOWED,
  );
}

/** 409 DIAGNOSIS_ALREADY_LINKED: lượt đã gắn cây (C4 UC03 7a: chỉ lượt chưa gắn). */
export function diagnosisAlreadyLinked(): AppException {
  return new AppException(
    HttpStatus.CONFLICT,
    'DIAGNOSIS_ALREADY_LINKED',
    PLANT_MESSAGES.DIAGNOSIS_ALREADY_LINKED,
  );
}
