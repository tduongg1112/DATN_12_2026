import { HttpStatus } from '@nestjs/common';
import { AppException } from '../../common/exceptions/app.exception.js';
import {
  DEFAULT_ERRORS,
  VALIDATION_ERROR,
} from '../../common/exceptions/default-errors.js';
import { registerMessages } from '../../common/i18n/messages.js';
import { INVALID_IMAGE_MESSAGE } from '../../common/storage/image-validation.js';
import { AiServiceError } from './ai/ai-client.js';

/**
 * Câu thông báo của docs/diagnosis/api_diagnosis.md. Câu có ✎ trong tài liệu là câu
 * Claude soạn, Dương duyệt 22/11 (OQ-40).
 */
export const DIAGNOSIS_MESSAGES = {
  /** ✎ OQ-05 */
  CROP_REQUIRED: 'Vui lòng chọn loại cây',
  /** C4 UC02, BR-10 */
  AI_UNAVAILABLE: 'Hệ thống đang bận, vui lòng thử lại sau',
  /** ✎ */
  AI_IMAGE_REJECTED:
    'Ảnh chưa phân tích được. Hãy chụp lại một lá rõ nét, đủ sáng.',
  /** OQ-29 */
  NOT_FOUND: DEFAULT_ERRORS[HttpStatus.NOT_FOUND].message,
} as const;

/** Bản tiếng Anh (TD-40, OQ-80): Claude dịch từ bản tiếng Việt, Dương cho làm 01/12. */
registerMessages(DIAGNOSIS_MESSAGES, {
  CROP_REQUIRED: 'Please choose a crop',
  AI_UNAVAILABLE: 'The system is busy. Please try again later.',
  AI_IMAGE_REJECTED:
    "We couldn't analyze this photo. Take a new photo of a single leaf that is sharp and well lit.",
  NOT_FOUND: 'Not found',
});

/** 400 CROP_NOT_FOUND: loại cây không có hoặc đang ẩn (BR-07). */
export function cropNotFound(): AppException {
  return new AppException(
    HttpStatus.BAD_REQUEST,
    'CROP_NOT_FOUND',
    DIAGNOSIS_MESSAGES.CROP_REQUIRED,
    [{ field: 'cropId', message: DIAGNOSIS_MESSAGES.CROP_REQUIRED }],
  );
}

/**
 * 400 VALIDATION_ERROR trường `cropId`: chẩn đoán từ hồ sơ cây mà loại cây khác loại cây
 * của cây (BR-24; giao diện khoá chip loại cây nên chỉ gặp khi gửi tay).
 */
export function plantCropMismatch(): AppException {
  return new AppException(
    HttpStatus.BAD_REQUEST,
    VALIDATION_ERROR.code,
    VALIDATION_ERROR.message,
    [{ field: 'cropId', message: VALIDATION_ERROR.message }],
  );
}

/** 400 INVALID_IMAGE_TYPE: thiếu ảnh gốc hoặc ảnh đã chỉnh (BR-04, BR-06). */
export function missingImage(): AppException {
  return new AppException(
    HttpStatus.BAD_REQUEST,
    'INVALID_IMAGE_TYPE',
    INVALID_IMAGE_MESSAGE,
  );
}

/** 503 AI_UNAVAILABLE (BR-10, BR-11). */
export function aiUnavailable(): AppException {
  return new AppException(
    HttpStatus.SERVICE_UNAVAILABLE,
    'AI_UNAVAILABLE',
    DIAGNOSIS_MESSAGES.AI_UNAVAILABLE,
  );
}

/** 404 DIAGNOSIS_NOT_FOUND: không có, của người khác, chưa COMPLETED hoặc đã xoá mềm. */
export function diagnosisNotFound(): AppException {
  return new AppException(
    HttpStatus.NOT_FOUND,
    'DIAGNOSIS_NOT_FOUND',
    DIAGNOSIS_MESSAGES.NOT_FOUND,
  );
}

/**
 * Lỗi khi gọi AI → lỗi API (OQ-96): chỉ lớp lọc chặn ảnh (`image_rejected`, 422 `NOT_A_LEAF`)
 * thành 422 `AI_IMAGE_REJECTED`; mọi lỗi khác (400/422 khác, quá giờ, AI lỗi, sai hợp đồng,
 * lỗi lạ) thành 503 `AI_UNAVAILABLE` (BR-10).
 */
export function aiErrorToException(error: unknown): AppException {
  if (error instanceof AiServiceError && error.kind === 'image_rejected') {
    return new AppException(
      HttpStatus.UNPROCESSABLE_ENTITY,
      'AI_IMAGE_REJECTED',
      DIAGNOSIS_MESSAGES.AI_IMAGE_REJECTED,
    );
  }
  return aiUnavailable();
}
