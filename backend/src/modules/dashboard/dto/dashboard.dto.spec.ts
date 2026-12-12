import type { ArgumentMetadata } from '@nestjs/common';
import { AppException } from '../../../common/exceptions/app.exception.js';
import { createValidationPipe } from '../../../common/pipes/validation.pipe.js';
import { DashboardDiagnosesQuery, DashboardQuery } from './dashboard.dto.js';

const pipe = createValidationPipe();
const FROM = '2026-11-01T00:00:00+07:00';
const TO = '2026-11-30T12:00:00.000Z';

async function run<T>(cls: new () => T, value: unknown): Promise<T> {
  const meta: ArgumentMetadata = { type: 'query', metatype: cls };
  return (await pipe.transform(value, meta)) as T;
}

/** Trường lỗi; mọi lỗi phải là VALIDATION_ERROR với câu OQ-29. */
async function invalidFields(
  cls: new () => unknown,
  value: unknown,
): Promise<string[]> {
  const e = await run(cls, value).catch((err: unknown) => err);
  expect(e).toBeInstanceOf(AppException);
  const body = (e as AppException).getResponse() as {
    code: string;
    errors: { field: string; message: string }[];
  };
  expect(body.code).toBe('VALIDATION_ERROR');
  body.errors.forEach((x) => expect(x.message).toBe('Dữ liệu không hợp lệ'));
  return [...new Set(body.errors.map((x) => x.field))];
}

describe('DashboardQuery (S1)', () => {
  it('nhận from, to ISO có múi giờ và tz IANA', async () => {
    await expect(
      run(DashboardQuery, { from: FROM, to: TO, tz: 'Asia/Ho_Chi_Minh' }),
    ).resolves.toEqual({ from: FROM, to: TO, tz: 'Asia/Ho_Chi_Minh' });
    await expect(
      run(DashboardQuery, { from: FROM, to: TO, tz: 'UTC' }),
    ).resolves.toMatchObject({ tz: 'UTC' });
  });

  it.each([
    [{ to: TO }, 'from'],
    [{ from: FROM }, 'to'],
    [{ from: '2026-11-01T00:00:00', to: TO }, 'from'],
    [{ from: '2026-11-01', to: TO }, 'from'],
    [{ from: FROM, to: '2026-13-01T00:00:00Z' }, 'to'],
    [{ from: FROM, to: TO, tz: 'Mars/Olympus' }, 'tz'],
    [{ from: FROM, to: TO, tz: "Asia/Ho_Chi_Minh'; --" }, 'tz'],
    [{ from: FROM, to: TO, tz: 'A'.repeat(65) }, 'tz'],
  ])('%o → lỗi trường %s', async (value, field) => {
    expect(await invalidFields(DashboardQuery, value)).toEqual([field]);
  });
});

describe('DashboardDiagnosesQuery (S2)', () => {
  it('mặc định trang 1 cỡ 20; ép kiểu số', async () => {
    await expect(
      run(DashboardDiagnosesQuery, {
        from: FROM,
        to: TO,
        resultType: 'UNCERTAIN',
        cropId: '3',
        diseaseId: '7',
      }),
    ).resolves.toEqual({
      from: FROM,
      to: TO,
      resultType: 'UNCERTAIN',
      cropId: 3,
      diseaseId: 7,
      page: 1,
      pageSize: 20,
    });
  });

  it('nhận tz IANA ở S2 (OQ-106)', async () => {
    await expect(
      run(DashboardDiagnosesQuery, { from: FROM, to: TO, tz: 'UTC' }),
    ).resolves.toMatchObject({ tz: 'UTC' });
  });

  it.each([
    [{ resultType: 'FAILED' }, 'resultType'],
    [{ cropId: '0' }, 'cropId'],
    [{ diseaseId: 'abc' }, 'diseaseId'],
    [{ page: '0' }, 'page'],
    [{ pageSize: '51' }, 'pageSize'],
    [{ tz: 'Mars/Olympus' }, 'tz'],
  ])('%o → lỗi trường %s', async (value, field) => {
    expect(
      await invalidFields(DashboardDiagnosesQuery, {
        from: FROM,
        to: TO,
        ...value,
      }),
    ).toEqual([field]);
  });
});
