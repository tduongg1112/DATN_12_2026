import { In } from 'typeorm';
import type { Repository } from 'typeorm';
import type { UsersService } from '../accounts/users.service.js';
import type { Notification } from './entities/notification.entity.js';
import { NotificationsService } from './notifications.service.js';

function setup(adminIds: number[], alreadySent = false) {
  const tx = {
    query: vi.fn().mockResolvedValue([]),
    existsBy: vi.fn().mockResolvedValue(alreadySent),
    insert: vi.fn().mockResolvedValue({}),
  };
  const manager = {
    query: tx.query,
    getRepository: () => ({ existsBy: tx.existsBy, insert: tx.insert }),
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

describe('NotificationsService.notifyAdminsOnce (diagnosis BR-11, OQ-26, TD-25)', () => {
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
      tx.existsBy.mock.invocationCallOrder[0],
    );
  });

  it('kiểm tra trùng theo cả hai bản nội dung (specs_i18n BR-11)', async () => {
    const { service, tx } = setup([1, 7]);
    await service.notifyAdminsOnce(notice, 'k');
    expect(tx.existsBy).toHaveBeenCalledWith(
      expect.objectContaining({ content: In(['Nội dung', 'Content']) }),
    );
  });

  it('ADMIN đã nhận cùng nội dung thì không tạo nữa', async () => {
    const { service, tx } = setup([1, 7], true);
    await expect(service.notifyAdminsOnce(notice, 'k')).resolves.toBe(0);
    expect(tx.insert).not.toHaveBeenCalled();
  });

  it('chưa có ADMIN nào: không mở giao dịch, trả 0', async () => {
    const { service, repo } = setup([]);
    await expect(service.notifyAdminsOnce(notice, 'k')).resolves.toBe(0);
    expect(repo.manager.transaction).not.toHaveBeenCalled();
  });
});
