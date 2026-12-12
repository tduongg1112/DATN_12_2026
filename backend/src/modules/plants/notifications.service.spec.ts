import { In } from 'typeorm';
import type { Repository } from 'typeorm';
import type { UsersService } from '../accounts/users.service.js';
import type { Notification } from './entities/notification.entity.js';
import { NotificationsService } from './notifications.service.js';

function setup(adminIds: number[], alreadyNotifiedIds: number[] = []) {
  const tx = {
    query: vi.fn().mockResolvedValue([]),
    find: vi
      .fn()
      .mockResolvedValue(alreadyNotifiedIds.map((userId) => ({ userId }))),
    insert: vi.fn().mockResolvedValue({}),
  };
  const manager = {
    query: tx.query,
    getRepository: () => ({ find: tx.find, insert: tx.insert }),
  };
  const repo = {
    manager: {
      transaction: vi.fn(async (fn: (m: typeof manager) => unknown) =>
        fn(manager),
      ),
    },
  };
  const users = {
    findAdmins: vi
      .fn()
      .mockResolvedValue(
        adminIds.map((id) => ({ id, locale: id === 7 ? 'en' : 'vi' })),
      ),
  };
  const service = new NotificationsService(
    repo as unknown as Repository<Notification>,
    users as unknown as UsersService,
  );
  return { service, tx, repo };
}

const notice = (locale: 'vi' | 'en') =>
  locale === 'en'
    ? { title: 'Title', content: 'Content' }
    : { title: 'Tiêu đề', content: 'Nội dung' };

describe('NotificationsService.notifyAdminsOnce (diagnosis BR-11, OQ-26, TD-25, OQ-114)', () => {
  it('tạo một thông báo cho mỗi ADMIN, reminder_id để trống', async () => {
    const { service, tx } = setup([1, 7]);
    await expect(service.notifyAdminsOnce(notice, 'k')).resolves.toBe(2);
    expect(tx.insert).toHaveBeenCalledWith([
      { userId: 1, title: 'Tiêu đề', content: 'Nội dung' },
      { userId: 7, title: 'Title', content: 'Content' },
    ]);
  });

  it('khoá theo nội dung trước khi kiểm tra, để hai lượt cùng lúc không tạo trùng', async () => {
    const { service, tx } = setup([1]);
    await service.notifyAdminsOnce(notice, 'unknown-label:X');
    expect(tx.query).toHaveBeenCalledWith(
      'SELECT pg_advisory_xact_lock(hashtext($1))',
      ['notifications:unknown-label:X'],
    );
    expect(tx.query.mock.invocationCallOrder[0]).toBeLessThan(
      tx.find.mock.invocationCallOrder[0],
    );
  });

  it('kiểm tra trùng theo cả hai bản nội dung (specs_i18n BR-11)', async () => {
    const { service, tx } = setup([1, 7]);
    await service.notifyAdminsOnce(notice, 'k');
    expect(tx.find).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          content: In(['Nội dung', 'Content']),
        }),
      }),
    );
  });

  it('mọi ADMIN đã nhận cùng nội dung thì không tạo nữa', async () => {
    const { service, tx } = setup([1, 7], [1, 7]);
    await expect(service.notifyAdminsOnce(notice, 'k')).resolves.toBe(0);
    expect(tx.insert).not.toHaveBeenCalled();
  });

  it('chỉ gửi cho ADMIN chưa nhận khi có ADMIN mới (OQ-114)', async () => {
    const { service, tx } = setup([1, 7], [1]);
    await expect(service.notifyAdminsOnce(notice, 'k')).resolves.toBe(1);
    expect(tx.insert).toHaveBeenCalledWith([
      { userId: 7, title: 'Title', content: 'Content' },
    ]);
  });

  it('chưa có ADMIN nào: không mở giao dịch, trả 0', async () => {
    const { service, repo } = setup([]);
    await expect(service.notifyAdminsOnce(notice, 'k')).resolves.toBe(0);
    expect(repo.manager.transaction).not.toHaveBeenCalled();
  });
});

describe('NotificationsService.list (N1; thẻ thông báo, Dương yêu cầu 10/12)', () => {
  function listSetup(rows: Record<string, unknown>[]) {
    const calls: { method: string; args: unknown[] }[] = [];
    const qb: Record<string, unknown> = {};
    for (const method of [
      'leftJoin',
      'select',
      'addSelect',
      'where',
      'orderBy',
      'addOrderBy',
      'offset',
      'limit',
    ]) {
      qb[method] = (...args: unknown[]) => {
        calls.push({ method, args });
        return qb;
      };
    }
    qb.getRawMany = vi.fn().mockResolvedValue(rows);
    const repo = {
      createQueryBuilder: vi.fn().mockReturnValue(qb),
      countBy: vi
        .fn()
        .mockImplementation((where: { isRead?: boolean }) =>
          Promise.resolve(where.isRead === false ? 1 : rows.length),
        ),
    };
    const service = new NotificationsService(
      repo as unknown as Repository<Notification>,
      {} as UsersService,
    );
    return { service, calls };
  }

  it('nối lịch nhắc và cây, trả loại việc và tên cây', async () => {
    const createdAt = new Date('2026-12-10T02:00:00Z');
    const { service, calls } = listSetup([
      {
        id: '5',
        title: 'Tưới nước',
        content: 'Đến giờ tưới cây Lúa ruộng trên',
        isRead: false,
        createdAt,
        plantId: '12',
        reminderType: 'WATERING',
        plantName: 'Lúa ruộng trên',
      },
    ]);
    await expect(service.list(3, 1, 20)).resolves.toEqual({
      items: [
        {
          id: 5,
          title: 'Tưới nước',
          content: 'Đến giờ tưới cây Lúa ruộng trên',
          isRead: false,
          createdAt,
          plantId: 12,
          reminderType: 'WATERING',
          plantName: 'Lúa ruộng trên',
        },
      ],
      page: 1,
      pageSize: 20,
      total: 1,
      unreadCount: 1,
    });
    expect(calls).toContainEqual({
      method: 'leftJoin',
      args: ['n.reminder', 'r'],
    });
    expect(calls).toContainEqual({
      method: 'leftJoin',
      args: ['r.plant', 'p'],
    });
    expect(calls).toContainEqual({
      method: 'addSelect',
      args: ['r.reminderType', 'reminderType'],
    });
    expect(calls).toContainEqual({
      method: 'addSelect',
      args: ['p.name', 'plantName'],
    });
  });

  it('thông báo không gắn lịch nhắc (cho ADMIN, hoặc lịch nhắc đã xoá): ba trường là null', async () => {
    const { service } = listSetup([
      {
        id: 6,
        title: 'Mã lớp lạ',
        content: 'Nội dung',
        isRead: true,
        createdAt: new Date(),
        plantId: null,
        reminderType: null,
        plantName: null,
      },
    ]);
    const page = await service.list(1, 1, 20);
    expect(page.items[0]).toMatchObject({
      plantId: null,
      reminderType: null,
      plantName: null,
    });
  });
});
