import type { ArgumentMetadata } from '@nestjs/common';
import { AppException } from '../../../common/exceptions/app.exception.js';
import { createValidationPipe } from '../../../common/pipes/validation.pipe.js';
import {
  CreatePlantDto,
  CreatePlantLogDto,
  CreateReminderDto,
  ListPlantsQuery,
  UpdatePlantDto,
  UpdatePlantLogDto,
  UpdatePlantStatusDto,
} from './plant.dto.js';

const pipe = createValidationPipe();
const REQUIRED = 'Vui lòng nhập tên gọi và chọn loại cây';

async function run<T>(
  cls: new () => T,
  value: unknown,
  type: ArgumentMetadata['type'] = 'body',
): Promise<T> {
  return (await pipe.transform(value, { type, metatype: cls })) as T;
}

async function errorsOf(
  cls: new () => unknown,
  value: unknown,
  type: ArgumentMetadata['type'] = 'body',
): Promise<Record<string, string>> {
  const e = await run(cls, value, type).catch((err: unknown) => err);
  expect(e).toBeInstanceOf(AppException);
  const body = (e as AppException).getResponse() as {
    code: string;
    errors: { field: string; message: string }[];
  };
  expect(body.code).toBe('VALIDATION_ERROR');
  return Object.fromEntries(body.errors.map((x) => [x.field, x.message]));
}

describe('ListPlantsQuery (P1, OQ-45)', () => {
  it('mặc định trang 1, 10 cây; tối đa 50', async () => {
    await expect(run(ListPlantsQuery, {}, 'query')).resolves.toEqual({
      page: 1,
      pageSize: 10,
    });
    expect(
      await errorsOf(ListPlantsQuery, { pageSize: '51' }, 'query'),
    ).toEqual({ pageSize: 'Dữ liệu không hợp lệ' });
  });
});

describe('CreatePlantDto (P2, BR-02)', () => {
  it('cắt khoảng trắng, ép kiểu cropId, ô trống coi như không gửi', async () => {
    await expect(
      run(CreatePlantDto, {
        name: '  Cà chua ban công ',
        cropId: '3',
        plantedDate: '',
        note: '  ',
      }),
    ).resolves.toEqual({ name: 'Cà chua ban công', cropId: 3 });
  });

  it('thiếu tên gọi và loại cây: câu C4 6.1 ở cả hai trường', async () => {
    expect(await errorsOf(CreatePlantDto, { name: '   ' })).toEqual({
      name: REQUIRED,
      cropId: REQUIRED,
    });
  });

  it('tên quá 100 ký tự, ghi chú quá 255 ký tự: câu riêng', async () => {
    expect(
      await errorsOf(CreatePlantDto, {
        name: 'a'.repeat(101),
        cropId: '1',
        note: 'b'.repeat(256),
      }),
    ).toEqual({
      name: 'Tên gọi tối đa 100 ký tự',
      note: 'Vị trí hoặc ghi chú tối đa 255 ký tự',
    });
  });

  it('ngày trồng (OQ-103): nhận hôm nay theo giờ Việt Nam; ngày mai thì báo; ngày không có thật thì 400', async () => {
    vi.useFakeTimers();
    try {
      // 23:59 giờ Việt Nam ngày 05/12
      vi.setSystemTime(new Date('2026-12-05T16:59:00Z'));
      await expect(
        run(CreatePlantDto, {
          name: 'A',
          cropId: '1',
          plantedDate: '2026-12-05',
        }),
      ).resolves.toMatchObject({ plantedDate: '2026-12-05' });
      expect(
        await errorsOf(CreatePlantDto, {
          name: 'A',
          cropId: '1',
          plantedDate: '2026-12-06',
        }),
      ).toEqual({ plantedDate: 'Ngày trồng không được sau hôm nay' });

      // 00:30 giờ Việt Nam ngày 06/12
      vi.setSystemTime(new Date('2026-12-05T17:30:00Z'));
      await expect(
        run(CreatePlantDto, {
          name: 'A',
          cropId: '1',
          plantedDate: '2026-12-06',
        }),
      ).resolves.toMatchObject({ plantedDate: '2026-12-06' });
      expect(
        await errorsOf(CreatePlantDto, {
          name: 'A',
          cropId: '1',
          plantedDate: '2026-12-07',
        }),
      ).toEqual({ plantedDate: 'Ngày trồng không được sau hôm nay' });
    } finally {
      vi.useRealTimers();
    }
    expect(
      await errorsOf(CreatePlantDto, {
        name: 'A',
        cropId: '1',
        plantedDate: '2026-02-30',
      }),
    ).toEqual({ plantedDate: 'Dữ liệu không hợp lệ' });
  });
});

describe('UpdatePlantDto (P4, BR-10)', () => {
  it('mọi trường tuỳ chọn; chuỗi rỗng ở ngày trồng, ghi chú nghĩa là xoá', async () => {
    await expect(run(UpdatePlantDto, {})).resolves.toEqual({});
    await expect(
      run(UpdatePlantDto, { plantedDate: '', note: '' }),
    ).resolves.toEqual({ plantedDate: null, note: null });
  });

  it('gửi tên rỗng: câu C4 6.1', async () => {
    expect(await errorsOf(UpdatePlantDto, { name: ' ' })).toEqual({
      name: REQUIRED,
    });
  });
});

describe('UpdatePlantStatusDto (P6)', () => {
  it('nhận tình trạng người dùng chọn được; không nhận HEALTHY', async () => {
    await expect(
      run(UpdatePlantStatusDto, { status: 'TREATING' }),
    ).resolves.toEqual({ status: 'TREATING' });
    expect(await errorsOf(UpdatePlantStatusDto, { status: 'HEALTHY' })).toEqual(
      { status: 'Dữ liệu không hợp lệ' },
    );
  });
});

describe('CreatePlantLogDto (P7, BR-09)', () => {
  it('thiếu nội dung, nội dung quá 1000 ký tự, ngày sau hôm nay giờ Việt Nam (OQ-103): câu riêng', async () => {
    expect(await errorsOf(CreatePlantLogDto, { content: '  ' })).toEqual({
      content: 'Vui lòng nhập nội dung ghi chú',
    });
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date('2026-12-05T16:59:00Z'));
      expect(
        await errorsOf(CreatePlantLogDto, {
          content: 'x'.repeat(1001),
          actionDate: '2026-12-06',
        }),
      ).toEqual({
        content: 'Nội dung tối đa 1000 ký tự',
        actionDate: 'Ngày thực hiện không được sau hôm nay',
      });
      vi.setSystemTime(new Date('2026-12-05T17:30:00Z'));
      await expect(
        run(CreatePlantLogDto, {
          content: 'Tưới cây',
          actionDate: '2026-12-06',
        }),
      ).resolves.toMatchObject({ actionDate: '2026-12-06' });
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('UpdatePlantStatusDto "Bị bệnh lại" (OQ-85)', () => {
  it('nhận DISEASED', async () => {
    await expect(
      run(UpdatePlantStatusDto, { status: 'DISEASED' }),
    ).resolves.toMatchObject({ status: 'DISEASED' });
  });
});

describe('CreateReminderDto (R1, BR-14, OQ-83)', () => {
  const inHours = (h: number) =>
    new Date(Date.now() + h * 60 * 60 * 1000).toISOString();

  it('hợp lệ: loại, thời điểm có múi giờ, ghi chú tuỳ chọn (cắt khoảng trắng, rỗng bỏ qua)', async () => {
    await expect(
      run(CreateReminderDto, {
        type: 'TREATMENT',
        remindAt: inHours(2),
        note: '  Phun gốc  ',
      }),
    ).resolves.toMatchObject({ type: 'TREATMENT', note: 'Phun gốc' });
    const dto = await run(CreateReminderDto, {
      type: 'OTHER',
      remindAt: '2026-12-01T07:00:00+07:00'.replace(
        '2026-12-01',
        new Date(Date.now() + 2 * 24 * 60 * 60 * 1000)
          .toISOString()
          .slice(0, 10),
      ),
      note: '   ',
    });
    expect(dto.note).toBeUndefined();
  });

  it('loại không có trong danh sách: câu chọn loại', async () => {
    expect(
      await errorsOf(CreateReminderDto, {
        type: 'SPRAY',
        remindAt: inHours(2),
      }),
    ).toEqual({ type: 'Vui lòng chọn loại lịch nhắc' });
  });

  it('thiếu hoặc sai dạng thời điểm (không có múi giờ): câu chọn ngày giờ', async () => {
    for (const remindAt of [undefined, '', '2026-12-05', '2026-12-05T07:00']) {
      expect(
        await errorsOf(CreateReminderDto, { type: 'WATERING', remindAt }),
      ).toEqual({ remindAt: 'Vui lòng chọn ngày và giờ nhắc' });
    }
  });

  it('thời điểm đã qua: câu riêng', async () => {
    expect(
      await errorsOf(CreateReminderDto, {
        type: 'WATERING',
        remindAt: inHours(-1),
      }),
    ).toEqual({ remindAt: 'Thời gian nhắc phải sau thời điểm hiện tại' });
  });

  it('quá 365 ngày tới: câu riêng', async () => {
    expect(
      await errorsOf(CreateReminderDto, {
        type: 'WATERING',
        remindAt: inHours(24 * 366),
      }),
    ).toEqual({ remindAt: 'Chỉ đặt được lịch nhắc trong vòng 365 ngày tới' });
  });

  it('ghi chú quá 500 ký tự', async () => {
    expect(
      await errorsOf(CreateReminderDto, {
        type: 'RECHECK',
        remindAt: inHours(2),
        note: 'a'.repeat(501),
      }),
    ).toEqual({ note: 'Ghi chú tối đa 500 ký tự' });
  });
});

describe('Giá trị không phải chuỗi và ngày không có thật', () => {
  it('ô tên, nội dung nhận số thay vì chuỗi: báo lỗi, không ném lỗi máy chủ', async () => {
    expect(
      (await errorsOf(CreatePlantDto, { name: 5, cropId: '3' })).name,
    ).toBeDefined();
    expect(
      (await errorsOf(CreatePlantLogDto, { content: 5 })).content,
    ).toBeDefined();
  });

  it.each(['2026-13-45', '2026-02-30', 'hôm nay', 20261201])(
    'ngày thực hiện %s: lỗi dữ liệu',
    async (actionDate) => {
      expect(
        Object.keys(
          await errorsOf(CreatePlantLogDto, { content: 'Tưới', actionDate }),
        ),
      ).toEqual(['actionDate']);
    },
  );

  it('sửa cây: null là xoá giá trị, giống ô để trống', async () => {
    const dto = await run(UpdatePlantDto, { note: null, plantedDate: '' });
    expect(dto).toMatchObject({ note: null, plantedDate: null });
  });

  it.each([
    ['true', true],
    ['false', false],
    [true, true],
  ])(
    'sửa ghi chú: removeImage %j hiểu là %s',
    async (removeImage, expected) => {
      const dto = await run(UpdatePlantLogDto, {
        content: 'Tưới',
        removeImage,
      });
      expect(dto.removeImage).toBe(expected);
    },
  );

  it('sửa ghi chú: removeImage lạ thì lỗi dữ liệu', async () => {
    expect(
      Object.keys(
        await errorsOf(UpdatePlantLogDto, {
          content: 'Tưới',
          removeImage: 'co',
        }),
      ),
    ).toEqual(['removeImage']);
  });

  it('thời điểm nhắc đúng dạng nhưng không có thật: câu chọn ngày giờ', async () => {
    expect(
      await errorsOf(CreateReminderDto, {
        type: 'WATERING',
        remindAt: '2026-13-45T07:00:00Z',
      }),
    ).toEqual({ remindAt: 'Vui lòng chọn ngày và giờ nhắc' });
  });
});
