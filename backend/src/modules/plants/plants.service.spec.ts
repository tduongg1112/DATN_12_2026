import type { UsersService } from '../accounts/users.service.js';
import type { EntityManager, Repository } from 'typeorm';
import { AppException } from '../../common/exceptions/app.exception.js';
import type { StorageService } from '../../common/storage/storage.service.js';
import type { CropService } from '../catalog/crop.service.js';
import type { PlantDetail } from './dto/plant.dto.js';
import type { PlantLog } from './entities/plant-log.entity.js';
import type { HealthStatus, Plant } from './entities/plant.entity.js';
import { Reminder } from './entities/reminder.entity.js';
import type { PlantReadsQuery } from './plant-reads.query.js';
import { PlantsService } from './plants.service.js';

const DAY = 24 * 60 * 60 * 1000;

function setup(o: {
  plant?: Partial<Plant> | null;
  latest?: boolean;
  recheckDays?: number | null;
  /** Lịch nhắc mặc định (`RECHECK`, `SYSTEM`) đang bật của cây. */
  defaultReminderId?: number;
  /** Các lượt của cây cho "Bị bệnh lại" (mới nhất trước). */
  diagnosisRows?: {
    result_type: string;
    disease_id: number | null;
    disease_recheck_days: number | null;
  }[];
}) {
  const plant =
    o.plant === null
      ? null
      : {
          id: 4,
          userId: 7,
          name: 'Cây A',
          healthStatus: 'DISEASED',
          ...o.plant,
        };
  const plantRepo = { findOne: vi.fn().mockResolvedValue(plant) };
  const reminderRepo = {
    findOne: vi
      .fn()
      .mockResolvedValue(
        o.defaultReminderId ? { id: o.defaultReminderId } : null,
      ),
    find: vi.fn().mockResolvedValue([]),
    update: vi.fn().mockResolvedValue({}),
    insert: vi.fn().mockResolvedValue({}),
  };
  const manager = {
    getRepository: (entity: unknown) =>
      entity === Reminder ? reminderRepo : plantRepo,
    update: vi.fn().mockResolvedValue({}),
    insert: vi.fn().mockResolvedValue({}),
  };
  const reads = {
    isLatestForPlant: vi.fn().mockResolvedValue(o.latest ?? true),
    recheckDaysOf: vi.fn().mockResolvedValue(o.recheckDays ?? null),
    diagnosesOf: vi.fn().mockResolvedValue(o.diagnosisRows ?? []),
  };
  const service = new PlantsService(
    {
      manager: {
        transaction: async (fn: (m: typeof manager) => unknown) => fn(manager),
      },
    } as unknown as Repository<Plant>,
    {} as Repository<PlantLog>,
    {} as Repository<Reminder>,
    reads as unknown as PlantReadsQuery,
    {} as CropService,
    {} as StorageService,
    { getLocale: async () => 'vi' } as unknown as UsersService,
  );
  return { service, manager, reads, plantRepo, reminderRepo };
}

const diagnosis = (resultType: 'DISEASE' | 'HEALTHY' | 'UNCERTAIN') => ({
  id: 15,
  userId: 7,
  createdAt: new Date('2026-11-23T09:00:00Z'),
  resultType,
});

/** Số ngày từ bây giờ tới `at` (làm tròn). */
const daysFromNow = (at: Date) => Math.round((at.getTime() - Date.now()) / DAY);

describe('PlantsService.applyDiagnosis (diagnosis BR-25, Bảng 4.8, OQ-48)', () => {
  it('khoá cây của chính người gọi trong giao dịch của bên gọi', async () => {
    const s = setup({});
    await s.service.applyDiagnosis(
      s.manager as unknown as EntityManager,
      4,
      diagnosis('DISEASE'),
    );
    expect(s.plantRepo.findOne).toHaveBeenCalledWith({
      where: { id: 4, userId: 7 },
      lock: { mode: 'pessimistic_write' },
    });
  });

  it.each([
    ['NOT_DIAGNOSED', 'DISEASE', 'DISEASED', false],
    ['HEALTHY', 'DISEASE', 'DISEASED', false],
    ['DISEASED', 'HEALTHY', 'HEALTHY', true],
    ['TREATING', 'HEALTHY', 'HEALTHY', true],
    ['RECOVERED', 'HEALTHY', 'HEALTHY', false],
    ['DISEASED', 'UNCERTAIN', 'DISEASED', false],
  ] as const)(
    'cây %s + kết quả %s → %s, gợi ý "Đã khỏi": %s',
    async (before, result, after, suggest) => {
      const s = setup({ plant: { healthStatus: before as HealthStatus } });
      const link = await s.service.applyDiagnosis(
        s.manager as unknown as EntityManager,
        4,
        diagnosis(result),
      );
      expect(link).toEqual({
        plant: { id: 4, name: 'Cây A', healthStatus: after },
        suggestRecovered: suggest,
        suggestions: [],
      });
      if (before === after) expect(s.manager.update).not.toHaveBeenCalled();
      else expect(s.manager.update).toHaveBeenCalled();
    },
  );

  it('lượt không phải mới nhất của cây: không đổi tình trạng, không đặt nhắc', async () => {
    const s = setup({ plant: { healthStatus: 'DISEASED' }, latest: false });
    const link = await s.service.applyDiagnosis(
      s.manager as unknown as EntityManager,
      4,
      diagnosis('DISEASE'),
    );
    expect(link).toMatchObject({
      plant: { healthStatus: 'DISEASED' },
      suggestRecovered: false,
    });
    expect(s.manager.update).not.toHaveBeenCalled();
    expect(s.reminderRepo.insert).not.toHaveBeenCalled();
    expect(s.reminderRepo.update).not.toHaveBeenCalled();
  });

  it('lượt bệnh được áp: tự tạo lịch nhắc mặc định sau recheck_days, không gợi ý (BR-20, OQ-84)', async () => {
    const s = setup({ plant: { healthStatus: 'HEALTHY' }, recheckDays: 5 });
    const link = await s.service.applyDiagnosis(
      s.manager as unknown as EntityManager,
      4,
      diagnosis('DISEASE'),
    );
    expect(link?.suggestions).toEqual([]);
    expect(s.reads.recheckDaysOf).toHaveBeenCalledWith(s.manager, 15);
    expect(s.reminderRepo.findOne).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          plantId: 4,
          reminderType: 'RECHECK',
          source: 'SYSTEM',
          isActive: true,
        },
      }),
    );
    const [created] = s.reminderRepo.insert.mock.calls[0] as [
      {
        plantId: number;
        reminderType: string;
        title: string;
        nextRemindAt: Date;
        repeatDays: number | null;
        source: string;
      },
    ];
    expect(created).toMatchObject({
      plantId: 4,
      reminderType: 'RECHECK',
      title: 'Kiểm tra lại cây',
      repeatDays: null,
      source: 'SYSTEM',
    });
    expect(daysFromNow(created.nextRemindAt)).toBe(5);
  });

  it('bệnh chưa có recheck_days: lịch nhắc mặc định sau 7 ngày', async () => {
    const s = setup({ recheckDays: null });
    await s.service.applyDiagnosis(
      s.manager as unknown as EntityManager,
      4,
      diagnosis('DISEASE'),
    );
    const [created] = s.reminderRepo.insert.mock.calls[0] as [
      { nextRemindAt: Date },
    ];
    expect(daysFromNow(created.nextRemindAt)).toBe(7);
  });

  it('đã có lịch nhắc mặc định đang bật: dời mốc theo lần mới, không tạo trùng', async () => {
    const s = setup({ recheckDays: 3, defaultReminderId: 21 });
    await s.service.applyDiagnosis(
      s.manager as unknown as EntityManager,
      4,
      diagnosis('DISEASE'),
    );
    expect(s.reminderRepo.insert).not.toHaveBeenCalled();
    const [id, changes] = s.reminderRepo.update.mock.calls[0] as [
      number,
      { nextRemindAt: Date },
    ];
    expect(id).toBe(21);
    expect(daysFromNow(changes.nextRemindAt)).toBe(3);
  });

  it('lượt khoẻ hoặc không chắc chắn: không đặt nhắc mặc định', async () => {
    for (const result of ['HEALTHY', 'UNCERTAIN'] as const) {
      const s = setup({ recheckDays: 7 });
      await s.service.applyDiagnosis(
        s.manager as unknown as EntityManager,
        4,
        diagnosis(result),
      );
      expect(s.reminderRepo.insert).not.toHaveBeenCalled();
    }
  });

  it('UNCERTAIN không cần kiểm tra lượt mới nhất', async () => {
    const s = setup({});
    await s.service.applyDiagnosis(
      s.manager as unknown as EntityManager,
      4,
      diagnosis('UNCERTAIN'),
    );
    expect(s.reads.isLatestForPlant).not.toHaveBeenCalled();
  });

  it('cây không còn (đã xoá hoặc của người khác): trả null', async () => {
    const s = setup({ plant: null });
    await expect(
      s.service.applyDiagnosis(
        s.manager as unknown as EntityManager,
        4,
        diagnosis('DISEASE'),
      ),
    ).resolves.toBeNull();
  });
});

describe('PlantsService.changeStatus (BR-08, BR-16, OQ-47, OQ-85)', () => {
  it('chuyển không được phép: 400 PLANT_STATUS_NOT_ALLOWED, không ghi gì', async () => {
    const s = setup({ plant: { healthStatus: 'NOT_DIAGNOSED' } });
    const e = await s.service
      .changeStatus(7, 4, 'TREATING')
      .catch((err: unknown) => err);
    expect(e).toBeInstanceOf(AppException);
    expect((e as AppException).code).toBe('PLANT_STATUS_NOT_ALLOWED');
    expect(s.manager.update).not.toHaveBeenCalled();
    expect(s.manager.insert).not.toHaveBeenCalled();
  });

  it('cây không có: 404 PLANT_NOT_FOUND', async () => {
    const s = setup({ plant: null });
    const e = await s.service
      .changeStatus(7, 4, 'RECOVERED')
      .catch((err: unknown) => err);
    expect((e as AppException).code).toBe('PLANT_NOT_FOUND');
  });

  it('"Bị bệnh lại" chỉ từ "Đã khỏi": cây đang khoẻ thì 400', async () => {
    const s = setup({ plant: { healthStatus: 'HEALTHY' } });
    const e = await s.service
      .changeStatus(7, 4, 'DISEASED')
      .catch((err: unknown) => err);
    expect((e as AppException).code).toBe('PLANT_STATUS_NOT_ALLOWED');
  });

  it('"Bị bệnh lại": đổi tình trạng, ghi mốc dòng thời gian, đặt nhắc mặc định theo lượt bệnh gần nhất', async () => {
    const s = setup({
      plant: { healthStatus: 'RECOVERED' },
      diagnosisRows: [
        {
          result_type: 'HEALTHY',
          disease_id: null,
          disease_recheck_days: null,
        },
        { result_type: 'DISEASE', disease_id: 3, disease_recheck_days: 5 },
      ],
    });
    vi.spyOn(s.service, 'getDetail').mockResolvedValue({} as PlantDetail);

    await s.service.changeStatus(7, 4, 'DISEASED');

    expect(s.manager.update).toHaveBeenCalledWith(expect.anything(), 4, {
      healthStatus: 'DISEASED',
    });
    expect(s.manager.insert).toHaveBeenCalledWith(expect.anything(), {
      plantId: 4,
      logType: 'STATUS_CHANGE',
      statusAfter: 'DISEASED',
    });
    const [created] = s.reminderRepo.insert.mock.calls[0] as [
      { reminderType: string; source: string; nextRemindAt: Date },
    ];
    expect(created).toMatchObject({
      reminderType: 'RECHECK',
      source: 'SYSTEM',
    });
    expect(daysFromNow(created.nextRemindAt)).toBe(5);
  });
});
