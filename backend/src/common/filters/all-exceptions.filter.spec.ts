import { HttpStatus, NotFoundException } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { VALIDATION_ERROR } from '../exceptions/default-errors.js';
import { AppException } from '../exceptions/app.exception.js';
import { AllExceptionsFilter } from './all-exceptions.filter.js';

describe('AllExceptionsFilter (TD-05)', () => {
  const filter = new AllExceptionsFilter();

  it('giữ nguyên code, message, errors của AppException', () => {
    const body = filter.toBody(
      new AppException(
        HttpStatus.CONFLICT,
        'AUTH_EMAIL_TAKEN',
        'Email này đã có tài khoản',
        [{ field: 'email', message: 'Email này đã có tài khoản' }],
      ),
    );
    expect(body).toEqual({
      statusCode: 409,
      code: 'AUTH_EMAIL_TAKEN',
      message: 'Email này đã có tài khoản',
      errors: [{ field: 'email', message: 'Email này đã có tài khoản' }],
    });
  });

  it('HttpException của Nest: dùng câu dự phòng tiếng Việt theo status', () => {
    expect(filter.toBody(new NotFoundException('Cannot GET /x'))).toEqual({
      statusCode: 404,
      code: 'NOT_FOUND',
      message: 'Không tìm thấy dữ liệu',
    });
  });

  it('lỗi lạ: 500 INTERNAL_ERROR, không lộ nội dung lỗi gốc', () => {
    const body = filter.toBody(new Error('relation "users" does not exist'));
    expect(body).toEqual({
      statusCode: 500,
      code: 'INTERNAL_ERROR',
      message: 'Đã có lỗi xảy ra, vui lòng thử lại sau',
    });
  });

  it('QueryFailedError mã 22021 (byte NUL/UTF-8 hỏng): 400 VALIDATION_ERROR', () => {
    const pgErr = Object.assign(new Error('invalid byte sequence'), {
      code: '22021',
    });
    const body = filter.toBody(new QueryFailedError('SELECT $1', [], pgErr));
    expect(body).toEqual({
      statusCode: 400,
      code: VALIDATION_ERROR.code,
      message: VALIDATION_ERROR.message,
    });
  });

  function hostWith(acceptLanguage?: string) {
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };
    const req = {
      headers: acceptLanguage ? { 'accept-language': acceptLanguage } : {},
    };
    const host = {
      switchToHttp: () => ({ getResponse: () => res, getRequest: () => req }),
    };
    return { res, host: host as never };
  }

  it('ghi đúng status và body ra response', () => {
    const { res, host } = hostWith();
    filter.catch(new NotFoundException(), host);
    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ code: 'NOT_FOUND' }),
    );
  });

  describe('theo Accept-Language (TD-05 sửa 01/12, specs_i18n BR-09)', () => {
    it('lỗi chung bằng tiếng Anh khi header là en', () => {
      const { res, host } = hostWith('en-US,en;q=0.9');
      filter.catch(new NotFoundException(), host);
      expect(res.json).toHaveBeenCalledWith({
        statusCode: 404,
        code: 'NOT_FOUND',
        message: 'Not found',
      });
    });

    it('AppException: message và errors[].message bằng tiếng Anh; code, field giữ nguyên', () => {
      const { res, host } = hostWith('en');
      filter.catch(
        new AppException(
          HttpStatus.BAD_REQUEST,
          VALIDATION_ERROR.code,
          VALIDATION_ERROR.message,
          [{ field: 'name', message: VALIDATION_ERROR.message }],
        ),
        host,
      );
      expect(res.json).toHaveBeenCalledWith({
        statusCode: 400,
        code: 'VALIDATION_ERROR',
        message: 'Invalid data',
        errors: [{ field: 'name', message: 'Invalid data' }],
      });
    });

    it('câu có tham số (LocalizedText) chọn đúng bản', () => {
      const e = new AppException(HttpStatus.CONFLICT, 'X', {
        vi: 'Câu tiếng Việt',
        en: 'English sentence',
      });
      expect(filter.toBody(e, 'en').message).toBe('English sentence');
      expect(filter.toBody(e, 'vi').message).toBe('Câu tiếng Việt');
      expect((e.getResponse() as { message: string }).message).toBe(
        'Câu tiếng Việt',
      );
    });

    it('không có header hoặc ngôn ngữ khác: tiếng Việt như cũ', () => {
      for (const header of [undefined, 'vi', 'fr,en;q=0.8']) {
        const { res, host } = hostWith(header);
        filter.catch(new NotFoundException(), host);
        expect(res.json).toHaveBeenCalledWith(
          expect.objectContaining({ message: 'Không tìm thấy dữ liệu' }),
        );
      }
    });
  });
});
