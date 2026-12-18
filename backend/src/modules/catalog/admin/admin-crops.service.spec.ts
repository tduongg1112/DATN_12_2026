import type { Repository } from 'typeorm';
import { AppException } from '../../../common/exceptions/app.exception.js';
import type { StorageService } from '../../../common/storage/storage.service.js';
import type { Crop } from '../entities/crop.entity.js';
import { AdminCropsService } from './admin-crops.service.js';
import type { CropFormDto } from './dto/admin-catalog.dto.js';

const ROW = {
  id: 3,
  code: 'MANGO',
  name: 'Xoài',
  name_en: null,
  image_url: null,
  status: 'ACTIVE',
  disease_count: 0,
  published_count: 0,
  healthy_class_code: null,
};
const form = (extra: Partial<CropFormDto> = {}) =>
  ({
    code: 'MANGO',
    name: 'Xoài',
    description: null,
    careGuide: null,
    wateringIntervalDays: null,
    fertilizingIntervalDays: null,
    healthyClassCode: null,
    removeImage: false,
    ...extra,
  }) as CropFormDto;
const pgUnique = (constraint: string) => ({
  driverError: { code: '23505', constraint },
});

/** `locked`: dòng loại cây đọc được khi khoá trong giao dịch (null: vừa bị xoá). */
function setup(locked: Partial<Crop> | null, exists = true) {
  const query = {
    setLock: vi.fn().mockReturnThis(),
    where: vi.fn().mockReturnThis(),
    andWhere: vi.fn().mockReturnThis(),
    getOne: vi.fn().mockResolvedValue(locked),
  };
  const noLabel = { ...query, getOne: vi.fn().mockResolvedValue(null) };
  const manager = {
    query: vi.fn().mockResolvedValue([]),
    insert: vi.fn().mockResolvedValue({ identifiers: [{ id: 3 }] }),
    update: vi.fn().mockResolvedValue({ affected: 2 }),
    getRepository: (entity: { name: string }) => ({
      createQueryBuilder: () => (entity.name === 'Crop' ? query : noLabel),
    }),
  };
  const crops = {
    existsBy: vi.fn().mockResolvedValue(exists),
    query: vi.fn().mockResolvedValue([ROW]),
    manager: {
      transaction: (work: (m: typeof manager) => unknown) => work(manager),
    },
  };
  const storage = {
    saveImage: vi.fn().mockResolvedValue({ key: 'crops/moi.jpg' }),
    deleteStored: vi.fn().mockResolvedValue(undefined),
    resolveUrl: vi.fn((key: string | null) => Promise.resolve(key)),
  };
  const service = new AdminCropsService(
    crops as unknown as Repository<Crop>,
    storage as unknown as StorageService,
  );
  return { service, manager, storage, crops };
}

async function codeOf(p: Promise<unknown>) {
  const e = await p.catch((err: unknown) => err);
  expect(e).toBeInstanceOf(AppException);
  const body = (e as AppException).getResponse() as { code: string };
  return [(e as AppException).getStatus(), body.code];
}

describe('AdminCropsService (C3 → C5)', () => {
  const image = Buffer.from('anh');

  it.each([
    ['uq_crops_code', 'CROP_CODE_TAKEN'],
    ['uq_crops_name', 'CROP_NAME_TAKEN'],
  ])(
    'hai yêu cầu cùng lúc vướng %s: 409 %s, xoá ảnh vừa lưu',
    async (constraint, code) => {
      const { service, manager, storage } = setup(null);
      manager.insert.mockRejectedValue(pgUnique(constraint));
      expect(await codeOf(service.create(form(), image))).toEqual([409, code]);
      expect(storage.deleteStored).toHaveBeenCalledWith('crops/moi.jpg');
    },
  );

  it('lỗi CSDL khác, hoặc ràng buộc không biết: ném nguyên lỗi', async () => {
    const { service, manager } = setup(null);
    const lost = new Error('mất kết nối');
    manager.insert.mockRejectedValueOnce(lost);
    await expect(service.create(form())).rejects.toBe(lost);
    const other = pgUnique('uq_khac');
    manager.insert.mockRejectedValueOnce(other);
    await expect(service.create(form())).rejects.toBe(other);
  });

  it('sửa loại cây không tồn tại: 404, chưa lưu ảnh', async () => {
    const { service, storage } = setup(null, false);
    expect(await codeOf(service.update(3, form(), image))).toEqual([
      404,
      'CROP_NOT_FOUND',
    ]);
    expect(storage.saveImage).not.toHaveBeenCalled();
  });

  it('loại cây mất ngay trước khi khoá: 404, xoá ảnh vừa lưu', async () => {
    const { service, storage } = setup(null);
    expect(await codeOf(service.update(3, form(), image))).toEqual([
      404,
      'CROP_NOT_FOUND',
    ]);
    expect(storage.deleteStored).toHaveBeenCalledWith('crops/moi.jpg');
  });

  it('thay ảnh: ghi ảnh mới rồi xoá ảnh cũ', async () => {
    const { service, manager, storage } = setup({ imageUrl: 'crops/cu.jpg' });
    await service.update(3, form(), image);
    expect(manager.update.mock.calls[0][2]).toMatchObject({
      imageUrl: 'crops/moi.jpg',
    });
    expect(storage.deleteStored).toHaveBeenCalledWith('crops/cu.jpg');
  });

  it('không gửi ảnh, không chọn bỏ ảnh: giữ ảnh cũ', async () => {
    const { service, manager, storage } = setup({ imageUrl: 'crops/cu.jpg' });
    await service.update(3, form());
    expect(manager.update.mock.calls[0][2]).toMatchObject({
      imageUrl: 'crops/cu.jpg',
    });
    expect(storage.deleteStored).not.toHaveBeenCalledWith('crops/cu.jpg');
  });

  it('ẩn loại cây không tồn tại: 404', async () => {
    const { service } = setup(null);
    expect(await codeOf(service.changeStatus(3, 'HIDDEN'))).toEqual([
      404,
      'CROP_NOT_FOUND',
    ]);
  });

  it('ẩn loại cây: trả số bệnh bị ẩn kèm', async () => {
    const { service } = setup({ status: 'ACTIVE' });
    await expect(service.changeStatus(3, 'HIDDEN')).resolves.toMatchObject({
      hiddenDiseases: 2,
    });
  });
});
