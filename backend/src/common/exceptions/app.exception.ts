import { HttpException, HttpStatus } from '@nestjs/common';
import { DEFAULT_LOCALE, type Locale } from '../i18n/locale.js';
import { translate, type MessageText } from '../i18n/messages.js';

/** Lỗi theo từng trường, để frontend hiện ngay dưới trường đó (TD-05). */
export interface FieldError {
  field: string;
  message: string;
}

/** Lỗi theo trường lúc tạo: câu có thể là câu tiếng Việt hoặc đủ hai bản. */
export interface FieldErrorInput {
  field: string;
  message: MessageText;
}

/** Dạng lỗi chuẩn của API (TD-05). */
export interface ErrorBody {
  statusCode: number;
  code: string;
  message: string;
  errors?: FieldError[];
}

/**
 * Lỗi nghiệp vụ. `code` là mã máy tiếng Anh UPPER_SNAKE; `message` là câu tiếng Việt chép đúng
 * từ specs, hoặc `{ vi, en }` với câu có tham số (be-coding-rules.md mục 5, TD-40).
 * `getResponse()` giữ bản tiếng Việt; exception filter gọi `toBody(locale)` để trả theo
 * `Accept-Language` (TD-05 sửa 01/12).
 */
export class AppException extends HttpException {
  /** Bản tiếng Việt của lỗi theo trường (giữ như trước để code và test cũ đọc được). */
  readonly errors?: FieldError[];

  constructor(
    status: HttpStatus,
    readonly code: string,
    private readonly text: MessageText,
    private readonly fieldErrors?: FieldErrorInput[],
  ) {
    const body = toBody(status, code, text, fieldErrors, DEFAULT_LOCALE);
    super(body, status);
    this.errors = body.errors;
  }

  /** Thân lỗi theo ngôn ngữ của request. */
  toBody(locale: Locale): ErrorBody {
    return toBody(
      this.getStatus(),
      this.code,
      this.text,
      this.fieldErrors,
      locale,
    );
  }
}

function toBody(
  status: number,
  code: string,
  text: MessageText,
  fieldErrors: FieldErrorInput[] | undefined,
  locale: Locale,
): ErrorBody {
  const body: ErrorBody = {
    statusCode: status,
    code,
    message: translate(text, locale),
  };
  if (fieldErrors?.length) {
    body.errors = fieldErrors.map((e) => ({
      field: e.field,
      message: translate(e.message, locale),
    }));
  }
  return body;
}
