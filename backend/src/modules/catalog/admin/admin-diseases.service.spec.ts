import type { Repository } from 'typeorm';
import { AppException } from '../../../common/exceptions/app.exception.js';
import type { StorageService } from '../../../common/storage/storage.service.js';
import type { DiseaseImage } from '../entities/disease-image.entity.js';
import type { Disease } from '../entities/disease.entity.js';
import { AdminDiseasesService } from './admin-diseases.service.js';
import type {
  CreateDiseaseDto,
  UpdateDiseaseDto,
} from './dto/admin-catalog.dto.js';

const dto = {
  cropId: 3,
  name: 'Mốc sương',
  classCode: null,
  status: 'DRAFT',
} as unknown as CreateDiseaseDto & UpdateDiseaseDto;

/** `locked`: dòng bệnh đọc được khi khoá trong giao dịch (null: vừa bị xoá). */
function setup(
  locked: Partial<Disease> | null,
  o: { exists?: boolean; cropExists?: boolean } = {},
) {
  const query = {
    setLock: vi.fn().mockReturnThis(),
    where: vi.fn().mockReturnThis(),
    getOne: vi.fn().mockResolvedValue(locked),
  };
  const manager = {
    getRepository: () => ({ createQueryBuilder: () => query }),
    query: vi.fn().mockResolvedValue([]),
    insert: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    existsBy: vi.fn().mockResolvedValue(o.cropExists ?? true),
    transaction: (work: (m: unknown) => unknown) => work(manager),
  };
  const storage = {
    saveImage: vi.fn().mockResolvedValue({ key: 'diseases/moi.jpg' }),
    deleteStored: vi.fn().mockResolvedValue(undefined),
  };
  const service = new AdminDiseasesService(
    {
      existsBy: vi.fn().mockResolvedValue(o.exists ?? true),
      manager,
    } as unknown as Repository<Disease>,
    {
      find: vi.fn().mockResolvedValue([{ id: 1, imageUrl: 'diseases/cu.jpg' }]),
    } as unknown as Repository<DiseaseImage>,
    storage as unknown as StorageService,
  );
  return { service, manager, storage };
}

async function codeOf(p: Promise<unknown>) {
  const e = await p.catch((err: unknown) => err);
  expect(e).toBeInstanceOf(AppException);
  const body = (e as AppException).getResponse() as { code: string };
  return [(e as AppException).getStatus(), body.code];
}

describe('AdminDiseasesService: bệnh hoặc loại cây không còn, hai yêu cầu cùng lúc', () => {
  it('sửa, đổi trạng thái, xoá bệnh không tồn tại: 404', async () => {
    const gone = setup(null, { exists: false });
    expect((await codeOf(gone.service.update(9, dto, [])))[0]).toBe(404);
    const deleted = setup(null);
    expect((await codeOf(deleted.service.update(9, dto, [])))[0]).toBe(404);
    expect((await codeOf(deleted.service.changeStatus(9, 'HIDDEN')))[0]).toBe(
      404,
    );
    expect((await codeOf(deleted.service.remove(9)))[0]).toBe(404);
    expect(deleted.storage.deleteStored).not.toHaveBeenCalled();
  });

  it('thêm bệnh cho loại cây không tồn tại: 400, chưa ghi gì', async () => {
    const { service, manager } = setup(null, { cropExists: false });
    expect((await codeOf(service.create(dto, [])))[0]).toBe(400);
    expect(manager.insert).not.toHaveBeenCalled();
  });

  it('hai yêu cầu cùng thêm một tên bệnh: yêu cầu sau nhận 409', async () => {
    const { service, manager } = setup(null);
    manager.insert.mockRejectedValue({
      driverError: { code: '23505', constraint: 'uq_diseases_crop_name' },
    });
    expect(await codeOf(service.create(dto, []))).toEqual([
      409,
      'DISEASE_NAME_TAKEN',
    ]);
  });

  it('ràng buộc không biết: ném nguyên lỗi', async () => {
    const { service, manager } = setup(null);
    const error = { driverError: { code: '23505', constraint: 'uq_khac' } };
    manager.insert.mockRejectedValue(error);
    await expect(service.create(dto, [])).rejects.toBe(error);
  });

  it('xoá bệnh gặp lỗi CSDL khác: ném nguyên lỗi, không xoá ảnh', async () => {
    const { service, manager, storage } = setup({ id: 9 });
    const error = new Error('mất kết nối');
    manager.delete.mockRejectedValue(error);
    await expect(service.remove(9)).rejects.toBe(error);
    expect(storage.deleteStored).not.toHaveBeenCalled();
  });
});
