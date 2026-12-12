import {
  Catch,
  HttpException,
  HttpStatus,
  Logger,
  type ArgumentsHost,
  type ExceptionFilter,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { QueryFailedError } from 'typeorm';
import { AppException, type ErrorBody } from '../exceptions/app.exception.js';
import {
  defaultErrorFor,
  VALIDATION_ERROR,
} from '../exceptions/default-errors.js';
import { DEFAULT_LOCALE, resolveLocale, type Locale } from '../i18n/locale.js';
import { hasEnglish, translate } from '../i18n/messages.js';

/**
 * Đưa mọi lỗi về dạng `{ statusCode, code, message, errors? }` (TD-05).
 * `message`, `errors[].message` theo `Accept-Language` của request (TD-05 sửa 01/12, TD-40).
 * Không để lộ stack trace hay câu SQL ra ngoài; lỗi 5xx được ghi log.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);
  /** Câu tiếng Việt đã cảnh báo thiếu bản tiếng Anh (mỗi câu cảnh báo một lần). */
  private readonly warnedMissing = new Set<string>();

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const req = http.getRequest<Request>();
    const res = http.getResponse<Response>();
    const locale = resolveLocale(req?.headers?.['accept-language']);
    const body = this.toBody(exception, locale);
    if (body.statusCode >= 500) {
      this.logger.error(
        exception instanceof Error ? exception.message : String(exception),
        exception instanceof Error ? exception.stack : undefined,
      );
    }
    if (locale === 'en') this.warnIfUntranslated(exception);
    res.status(body.statusCode).json(body);
  }

  toBody(exception: unknown, locale: Locale = DEFAULT_LOCALE): ErrorBody {
    if (exception instanceof AppException) {
      return exception.toBody(locale);
    }
    if (
      exception instanceof QueryFailedError &&
      (exception.driverError as { code?: string } | undefined)?.code === '22021'
    ) {
      return {
        statusCode: HttpStatus.BAD_REQUEST,
        code: VALIDATION_ERROR.code,
        message: translate(VALIDATION_ERROR.message, locale),
      };
    }
    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;
    const { code, message } = defaultErrorFor(status);
    return { statusCode: status, code, message: translate(message, locale) };
  }

  /** Câu tiếng Việt chưa có bản tiếng Anh: ghi cảnh báo để bổ sung (BR-08). */
  private warnIfUntranslated(exception: unknown): void {
    if (!(exception instanceof AppException)) return;
    const vi = exception.getResponse() as ErrorBody;
    const texts = [vi.message, ...(vi.errors ?? []).map((e) => e.message)];
    const english = exception.toBody('en');
    const translated = [
      english.message,
      ...(english.errors ?? []).map((e) => e.message),
    ];
    texts.forEach((text, i) => {
      if (text !== translated[i] || hasEnglish(text)) return;
      if (this.warnedMissing.has(text)) return;
      this.warnedMissing.add(text);
      this.logger.warn(`Câu chưa có bản tiếng Anh: "${text}"`);
    });
  }
}
