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
  /** Bệnh hạng 1 của lượt: `recheck_days` (null: chưa đặt) và mức độ nguy hại. */
  recheckDays?: number | null;
  severity?: 'LOW' | 'MEDIUM' | 'HIGH';
  /** Lượt không có bệnh hạng 1 (`recheckOf` trả null). */
  noDisease?: boolean;
  /** Lịch nhắc mặc định (`RECHECK`, `SYSTEM`) đang bật của cây. */
  defaultReminderId?: number;
  /** Các lượt của cây cho "Bị bệnh lại" (mới nhất trước). */
  diagnosisRows?: {
    result_type: string;
    disease_id: number | null;
    disease_recheck_days: number | null;
    disease_severity?: 'LOW' | 'MEDIUM' | 'HIGH' | null;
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
    recheckOf: vi.fn().mockResolvedValue(
      o.noDisease
        ? null
        : {
            recheckDays: o.recheckDays ?? null,
            severity: o.severity ?? 'MEDIUM',
          },
    ),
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
        // OQ-120: lượt bệnh được áp thì trả lịch "Kiểm tra lại cây" vừa đặt.
        recheck:
          result === 'DISEASE'
            ? { days: expect.any(Number), remindAt: expect.any(Date) }
            : null,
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
      recheck: null,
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
    expect(s.reads.recheckOf).toHaveBeenCalledWith(s.manager, 15);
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
    // OQ-120: trả đúng số ngày và mốc vừa ghi.
    expect(link?.recheck).toEqual({ days: 5, remindAt: created.nextRemindAt });
  });

  it.each([
    ['HIGH', 2],
    ['MEDIUM', 3],
    ['LOW', 5],
  ] as const)(
    'bệnh chưa có recheck_days, mức %s: lịch nhắc mặc định sau %i ngày (OQ-116)',
    async (severity, days) => {
      const s = setup({ recheckDays: null, severity });
      await s.service.applyDiagnosis(
        s.manager as unknown as EntityManager,
        4,
        diagnosis('DISEASE'),
      );
      const [created] = s.reminderRepo.insert.mock.calls[0] as [
        { nextRemindAt: Date },
      ];
      expect(daysFromNow(created.nextRemindAt)).toBe(days);
    },
  );

  it('có recheck_days thì dùng số của bệnh, không theo mức độ', async () => {
    const s = setup({ recheckDays: 1, severity: 'LOW' });
    await s.service.applyDiagnosis(
      s.manager as unknown as EntityManager,
      4,
      diagnosis('DISEASE'),
    );
    const [created] = s.reminderRepo.insert.mock.calls[0] as [
      { nextRemindAt: Date },
    ];
    expect(daysFromNow(created.nextRemindAt)).toBe(1);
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
        {
          result_type: 'DISEASE',
          disease_id: 3,
          disease_recheck_days: 5,
          disease_severity: 'HIGH',
        },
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
      actionDate: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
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

  it('OQ-103: P6 ghi action_date theo hôm nay giờ Việt Nam (00:30 VN = 17:30Z)', async () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date('2026-12-05T17:30:00Z'));
      const s = setup({ plant: { healthStatus: 'DISEASED' } });
      vi.spyOn(s.service, 'getDetail').mockResolvedValue({} as PlantDetail);

      await s.service.changeStatus(7, 4, 'TREATING');

      expect(s.manager.insert).toHaveBeenCalledWith(expect.anything(), {
        plantId: 4,
        logType: 'STATUS_CHANGE',
        statusAfter: 'TREATING',
        actionDate: '2026-12-06',
      });
    } finally {
      vi.useRealTimers();
    }
  });
});

/** Sửa, xoá lịch nhắc và ghi chú chăm sóc (R3, R4, P8, P9; OQ-117). */
function setupEdit(o: {
  reminder?: Partial<Reminder> | null;
  log?: Partial<PlantLog> | null;
  deleted?: number;
}) {
  const plantsRepo = {
    findOneBy: vi
      .fn()
      .mockImplementation(async (w: { id: number; userId: number }) =>
        w.id === 4 && w.userId === 7 ? { id: 4, userId: 7 } : null,
      ),
  };
  const reminder =
    o.reminder === null
      ? null
      : { id: 30, plantId: 4, isActive: true, ...o.reminder };
  const remindersRepo = {
    findOneBy: vi.fn().mockResolvedValue(reminder),
    findOneByOrFail: vi.fn().mockResolvedValue({
      ...reminder,
      reminderType: 'WATERING',
      title: 'Tưới nước',
      note: null,
      nextRemindAt: new Date(),
      repeatDays: null,
      source: 'USER',
    }),
    update: vi.fn().mockResolvedValue({}),
    delete: vi.fn().mockResolvedValue({ affected: o.deleted ?? 1 }),
  };
  const log =
    o.log === null
      ? null
      : {
          id: 50,
          plantId: 4,
          logType: 'CARE_NOTE',
          content: 'cũ',
          imageUrl: 'plant-logs/old.jpg',
          actionDate: '2026-12-01',
          ...o.log,
        };
  const logsRepo = {
    findOneBy: vi.fn().mockResolvedValue(log),
    findOneByOrFail: vi.fn().mockResolvedValue(log),
    update: vi.fn().mockResolvedValue({}),
    delete: vi.fn().mockResolvedValue({ affected: 1 }),
  };
  const storage = {
    saveImage: vi.fn().mockResolvedValue({ key: 'plant-logs/new.jpg' }),
    deleteStored: vi.fn().mockResolvedValue(undefined),
    resolveUrl: vi.fn(async (k: string | null) => k),
  };
  const service = new PlantsService(
    plantsRepo as unknown as Repository<Plant>,
    logsRepo as unknown as Repository<PlantLog>,
    remindersRepo as unknown as Repository<Reminder>,
    {} as PlantReadsQuery,
    {} as CropService,
    storage as unknown as StorageService,
    { getLocale: async () => 'vi' } as unknown as UsersService,
  );
  return { service, remindersRepo, logsRepo, storage };
}

describe('PlantsService sửa, xoá lịch nhắc (R3, R4; OQ-117)', () => {
  const dto = {
    type: 'FERTILIZING' as const,
    remindAt: '2026-12-20T07:00:00+07:00',
    note: undefined,
  };

  it('sửa: đổi loại, tiêu đề theo loại, thời điểm; ghi chú trống thì xoá ghi chú', async () => {
    const s = setupEdit({ reminder: { note: 'cũ' } });
    await s.service.updateReminder(7, 4, 30, dto);
    expect(s.remindersRepo.findOneBy).toHaveBeenCalledWith({
      id: 30,
      plantId: 4,
      isActive: true,
    });
    expect(s.remindersRepo.update).toHaveBeenCalledWith(30, {
      reminderType: 'FERTILIZING',
      title: 'Bón phân',
      note: null,
      nextRemindAt: new Date('2026-12-20T00:00:00Z'),
    });
  });

  it('lịch nhắc không có, đã tắt hoặc của cây khác: 404 REMINDER_NOT_FOUND', async () => {
    const s = setupEdit({ reminder: null });
    const e = await s.service
      .updateReminder(7, 4, 30, dto)
      .catch((err: unknown) => err);
    expect((e as AppException).code).toBe('REMINDER_NOT_FOUND');
    expect(s.remindersRepo.update).not.toHaveBeenCalled();
  });

  it('cây của người khác: 404 PLANT_NOT_FOUND, không đụng lịch nhắc', async () => {
    const s = setupEdit({});
    const e = await s.service
      .removeReminder(8, 4, 30)
      .catch((err: unknown) => err);
    expect((e as AppException).code).toBe('PLANT_NOT_FOUND');
    expect(s.remindersRepo.delete).not.toHaveBeenCalled();
  });

  it('xoá: xoá đúng lịch nhắc của cây; không có thì 404', async () => {
    const s = setupEdit({});
    await s.service.removeReminder(7, 4, 30);
    expect(s.remindersRepo.delete).toHaveBeenCalledWith({
      id: 30,
      plantId: 4,
    });
    const none = setupEdit({ deleted: 0 });
    const e = await none.service
      .removeReminder(7, 4, 31)
      .catch((err: unknown) => err);
    expect((e as AppException).code).toBe('REMINDER_NOT_FOUND');
  });
});

describe('PlantsService sửa, xoá ghi chú chăm sóc (P8, P9; OQ-117)', () => {
  it('chỉ tìm ghi chú loại CARE_NOTE của cây; mốc tình trạng trả 404', async () => {
    const s = setupEdit({ log: null });
    const e = await s.service
      .updateLog(7, 4, 50, { content: 'mới' })
      .catch((err: unknown) => err);
    expect(s.logsRepo.findOneBy).toHaveBeenCalledWith({
      id: 50,
      plantId: 4,
      logType: 'CARE_NOTE',
    });
    expect((e as AppException).code).toBe('PLANT_LOG_NOT_FOUND');
  });

  it('sửa nội dung, giữ ngày khi không gửi, giữ ảnh khi không gửi ảnh mới', async () => {
    const s = setupEdit({});
    await s.service.updateLog(7, 4, 50, { content: 'mới' });
    expect(s.logsRepo.update).toHaveBeenCalledWith(50, { content: 'mới' });
    expect(s.storage.deleteStored).not.toHaveBeenCalled();
  });

  it('ảnh mới thay ảnh cũ, xoá ảnh cũ sau khi lưu', async () => {
    const s = setupEdit({});
    await s.service.updateLog(
      7,
      4,
      50,
      { content: 'mới', actionDate: '2026-12-05' },
      Buffer.from('x'),
    );
    expect(s.logsRepo.update).toHaveBeenCalledWith(50, {
      content: 'mới',
      actionDate: '2026-12-05',
      imageUrl: 'plant-logs/new.jpg',
    });
    expect(s.storage.deleteStored).toHaveBeenCalledWith('plant-logs/old.jpg');
  });

  it('removeImage: bỏ ảnh và xoá ảnh khỏi kho', async () => {
    const s = setupEdit({});
    await s.service.updateLog(7, 4, 50, { content: 'mới', removeImage: true });
    expect(s.logsRepo.update).toHaveBeenCalledWith(50, {
      content: 'mới',
      imageUrl: null,
    });
    expect(s.storage.deleteStored).toHaveBeenCalledWith('plant-logs/old.jpg');
  });

  it('lưu lỗi thì xoá ảnh mới vừa lưu, giữ ảnh cũ', async () => {
    const s = setupEdit({});
    s.logsRepo.update.mockRejectedValueOnce(new Error('db'));
    await expect(
      s.service.updateLog(7, 4, 50, { content: 'mới' }, Buffer.from('x')),
    ).rejects.toThrow('db');
    expect(s.storage.deleteStored).toHaveBeenCalledWith('plant-logs/new.jpg');
    expect(s.storage.deleteStored).not.toHaveBeenCalledWith(
      'plant-logs/old.jpg',
    );
  });

  it('xoá ghi chú và ảnh kèm theo', async () => {
    const s = setupEdit({});
    await s.service.removeLog(7, 4, 50);
    expect(s.logsRepo.delete).toHaveBeenCalledWith({ id: 50 });
    expect(s.storage.deleteStored).toHaveBeenCalledWith('plant-logs/old.jpg');
  });
});
