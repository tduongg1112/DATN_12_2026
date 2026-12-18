import {
  BadRequestException,
  type CallHandler,
  type ExecutionContext,
  type NestInterceptor,
  type Type,
} from '@nestjs/common';
import { AppException } from '../../../common/exceptions/app.exception.js';
import { CATALOG_MESSAGES as M } from './catalog-messages.js';
import {
  CropImageInterceptor,
  DiseaseImagesInterceptor,
} from './catalog-upload.interceptor.js';

/** Chạy interceptor khi multer (lớp cha) ném `error`; trả lỗi mà API sẽ nhận. */
async function thrownBy(
  Interceptor: Type<NestInterceptor>,
  error: unknown,
): Promise<unknown> {
  const instance = new Interceptor();
  const parent = Object.getPrototypeOf(
    Object.getPrototypeOf(instance),
  ) as NestInterceptor;
  vi.spyOn(parent, 'intercept').mockRejectedValue(error);
  return Promise.resolve(
    instance.intercept({} as ExecutionContext, {} as CallHandler),
  ).catch((e: unknown) => e);
}

describe('Nhận ảnh của danh mục (OQ-60)', () => {
  afterEach(() => vi.restoreAllMocks());

  it('bệnh: quá 10 ảnh thì báo ở trường images', async () => {
    const e = await thrownBy(
      DiseaseImagesInterceptor,
      new BadRequestException('Too many files'),
    );
    expect(e).toBeInstanceOf(AppException);
    expect((e as AppException).getResponse()).toMatchObject({
      errors: [{ field: 'images', message: M.TOO_MANY_IMAGES }],
    });
  });

  it('loại cây: gửi nhiều hơn một ảnh hoặc sai tên trường thì 400 INVALID_IMAGE_TYPE', async () => {
    const e = await thrownBy(
      CropImageInterceptor,
      new BadRequestException('Unexpected file field'),
    );
    expect(e).toBeInstanceOf(AppException);
    expect((e as AppException).getResponse()).toMatchObject({
      statusCode: 400,
      code: 'INVALID_IMAGE_TYPE',
    });
  });

  it.each([
    ['bệnh', DiseaseImagesInterceptor],
    ['loại cây', CropImageInterceptor],
  ])('%s: lỗi khác thì giữ nguyên', async (_name, interceptor) => {
    const error = new BadRequestException('Malformed part header');
    expect(await thrownBy(interceptor, error)).toBe(error);
  });
});
