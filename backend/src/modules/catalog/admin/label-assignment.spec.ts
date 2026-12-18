import type { EntityManager } from 'typeorm';
import { Crop } from '../entities/crop.entity.js';
import { Disease } from '../entities/disease.entity.js';
import { ModelLabel } from '../entities/model-label.entity.js';
import { CATALOG_MESSAGES as M } from './catalog-messages.js';
import {
  assignLabel,
  LABEL_CLASS_CODE_CONSTRAINT,
  labelRaceConflict,
} from './label-assignment.js';

const raceError = {
  driverError: { code: '23505', constraint: LABEL_CLASS_CODE_CONSTRAINT },
};

/** EntityManager giả: `findOneBy` trả bản ghi theo entity. */
function manager(rows: {
  label?: Partial<ModelLabel> | null;
  disease?: Partial<Disease> | null;
  crop?: Partial<Crop> | null;
}): EntityManager {
  return {
    findOneBy: vi.fn((entity: unknown) => {
      if (entity === ModelLabel) return Promise.resolve(rows.label ?? null);
      if (entity === Disease) return Promise.resolve(rows.disease ?? null);
      if (entity === Crop) return Promise.resolve(rows.crop ?? null);
      return Promise.resolve(null);
    }),
  } as unknown as EntityManager;
}

describe('labelRaceConflict (hai yêu cầu cùng gán một mã lớp mới, BR-03)', () => {
  it('mã vừa được gán cho bệnh khác: 409 LABEL_ASSIGNED, câu C4 6.2 kèm tên bệnh', async () => {
    const m = manager({
      label: { labelType: 'DISEASE', diseaseId: 9, cropId: 3 },
      disease: { id: 9, name: 'Mốc sương' },
    });

    const error = await labelRaceConflict(m, raceError, 'X___a', 'classCode');

    expect(error?.getStatus()).toBe(409);
    expect(error?.getResponse()).toMatchObject({
      code: 'LABEL_ASSIGNED',
      message: M.LABEL_ASSIGNED_TO_DISEASE('Mốc sương'),
      errors: [
        {
          field: 'classCode',
          message: M.LABEL_ASSIGNED_TO_DISEASE('Mốc sương'),
        },
      ],
    });
  });

  it('mã vừa được gán làm mã khoẻ mạnh của loại cây khác: câu có tên loại cây', async () => {
    const m = manager({
      label: { labelType: 'HEALTHY', diseaseId: null, cropId: 3 },
      crop: { id: 3, name: 'Cà chua' },
    });

    const error = await labelRaceConflict(
      m,
      raceError,
      'X___healthy',
      'healthyClassCode',
    );

    expect(error?.getResponse()).toMatchObject({
      code: 'LABEL_ASSIGNED',
      message: M.LABEL_ASSIGNED_TO_CROP('Cà chua'),
    });
  });

  it.each([
    ['lỗi khác', new Error('khác'), 'X___a'],
    [
      'vi phạm ràng buộc khác',
      { driverError: { code: '23505', constraint: 'uq_diseases_crop_name' } },
      'X___a',
    ],
    ['không gán mã', raceError, null],
  ])('%s: trả null để bên gọi xử lý tiếp', async (_name, err, code) => {
    await expect(
      labelRaceConflict(manager({}), err, code, 'classCode'),
    ).resolves.toBeNull();
  });

  it('yêu cầu kia đã huỷ, không còn nhãn: trả null', async () => {
    await expect(
      labelRaceConflict(manager({}), raceError, 'X___a', 'classCode'),
    ).resolves.toBeNull();
  });

  it('bệnh vừa bị xoá: báo theo loại cây; loại cây cũng không còn thì trả null', async () => {
    const label = { labelType: 'DISEASE' as const, diseaseId: 9, cropId: 3 };
    const withCrop = await labelRaceConflict(
      manager({ label, crop: { id: 3, name: 'Cà chua' } }),
      raceError,
      'X___a',
      'classCode',
    );
    expect(withCrop?.getResponse()).toMatchObject({
      code: 'LABEL_ASSIGNED',
      message: M.LABEL_ASSIGNED_TO_CROP('Cà chua'),
    });
    await expect(
      labelRaceConflict(manager({ label }), raceError, 'X___a', 'classCode'),
    ).resolves.toBeNull();
  });
});

describe('assignLabel: bỏ gán mã lớp (BR-19)', () => {
  it('tắt nhãn đang gán, giữ dòng cũ cho lịch sử, không thêm nhãn mới', async () => {
    const query = {
      setLock: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      andWhere: vi.fn().mockReturnThis(),
      getOne: vi.fn().mockResolvedValue({ id: 5, classCode: 'X___a' }),
    };
    const labels = {
      createQueryBuilder: () => query,
      update: vi.fn(),
      insert: vi.fn(),
    };
    await assignLabel(
      { getRepository: () => labels } as unknown as EntityManager,
      { kind: 'DISEASE', diseaseId: 9, cropId: 3 },
      null,
      'classCode',
    );
    expect(labels.update).toHaveBeenCalledExactlyOnceWith(5, {
      isActive: false,
    });
    expect(labels.insert).not.toHaveBeenCalled();
  });
});
