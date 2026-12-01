import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import { resolveLocale, type Locale } from './locale.js';

/**
 * Ngôn ngữ của request, đọc từ header `Accept-Language` (docs/i18n/api_i18n.md mục 1).
 * Dùng ở controller rồi truyền xuống service đọc nội dung danh mục (TD-40).
 */
export const ReqLocale = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): Locale =>
    resolveLocale(
      ctx.switchToHttp().getRequest<Request>().headers['accept-language'],
    ),
);
