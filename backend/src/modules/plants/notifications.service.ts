import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, IsNull, Repository } from 'typeorm';
import { AppException } from '../../common/exceptions/app.exception.js';
import { DEFAULT_ERRORS } from '../../common/exceptions/default-errors.js';
import { LOCALES, type Locale } from '../../common/i18n/locale.js';
import { UsersService } from '../accounts/users.service.js';
import { Notification } from './entities/notification.entity.js';
import type { ReminderType } from './entities/reminder.entity.js';

/**
 * Một thông báo ở N1 (BR-19). `plantId` để mở chi tiết cây; `reminderType`, `plantName` để thẻ
 * thông báo hiện icon theo loại việc và tên cây (Dương yêu cầu 10/12). Cả ba là null khi thông
 * báo không gắn lịch nhắc (thông báo cho ADMIN) hoặc lịch nhắc đã bị xoá.
 */
export interface NotificationView {
  id: number;
  title: string;
  content: string;
  isRead: boolean;
  createdAt: Date;
  plantId: number | null;
  reminderType: ReminderType | null;
  plantName: string | null;
}

export interface NotificationsPage {
  items: NotificationView[];
  page: number;
  pageSize: number;
  total: number;
  unreadCount: number;
}

/** Thông báo theo ngôn ngữ người nhận (specs_i18n BR-10). */
export type LocalizedNotice = (locale: Locale) => {
  title: string;
  content: string;
};

/** N3: không có hoặc của người khác (OQ-29). */
export function notificationNotFound(): AppException {
  return new AppException(
    HttpStatus.NOT_FOUND,
    'NOTIFICATION_NOT_FOUND',
    DEFAULT_ERRORS[HttpStatus.NOT_FOUND].message,
  );
}

/**
 * Thông báo trong ứng dụng (bảng `notifications`, OQ-09). TD-25 (chốt 22/11): mô-đun
 * khác tạo thông báo qua service này. Đọc, đánh dấu đã đọc: N1 → N4 của `my_plants`
 * (BR-17, BR-19). Không có xoá thông báo.
 */
@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private readonly notifications: Repository<Notification>,
    private readonly users: UsersService,
  ) {}

  /**
   * Gửi một thông báo cho mọi ADMIN, trừ khi ADMIN đã từng nhận thông báo cùng nội dung
   * (diagnosis BR-11, OQ-26: không gửi trùng cho cùng một `class_code`). Trả số thông
   * báo đã tạo.
   *
   * Kiểm tra và tạo nằm trong một giao dịch, có khoá tư vấn theo nội dung, để hai lượt
   * chẩn đoán cùng lúc không cùng tạo một thông báo.
   */
  async notifyAdminsOnce(
    notice: LocalizedNotice,
    dedupeKey: string,
  ): Promise<number> {
    const admins = await this.users.findAdmins();
    if (admins.length === 0) return 0;
    // specs_i18n BR-11: đã gửi bằng ngôn ngữ nào cũng tính là đã gửi.
    const contents = [...new Set(LOCALES.map((l) => notice(l).content))];
    return this.notifications.manager.transaction(async (manager) => {
      await manager.query(`SELECT pg_advisory_xact_lock(hashtext($1))`, [
        `notifications:${dedupeKey}`,
      ]);
      const repo = manager.getRepository(Notification);
      // OQ-114: chống trùng theo từng người nhận để ADMIN thêm sau vẫn nhận được cảnh báo.
      const existing = await repo.find({
        select: { userId: true },
        where: {
          userId: In(admins.map((a) => a.id)),
          reminderId: IsNull(),
          content: In(contents),
        },
      });
      const notified = new Set(existing.map((r) => r.userId));
      const targets = admins.filter((a) => !notified.has(a.id));
      if (targets.length === 0) return 0;
      await repo.insert(
        targets.map((admin) => ({ userId: admin.id, ...notice(admin.locale) })),
      );
      return targets.length;
    });
  }

  /**
   * N1 (Q12): thông báo của mình, mới nhất trước, kèm số chưa đọc. Nối lịch nhắc và cây của
   * nó để lấy loại việc và tên cây (thẻ thông báo, Dương yêu cầu 10/12).
   */
  async list(
    userId: number,
    page: number,
    pageSize: number,
  ): Promise<NotificationsPage> {
    const [rows, total, unreadCount] = await Promise.all([
      this.notifications
        .createQueryBuilder('n')
        .leftJoin('n.reminder', 'r')
        .leftJoin('r.plant', 'p')
        .select('n.id', 'id')
        .addSelect('n.title', 'title')
        .addSelect('n.content', 'content')
        .addSelect('n.isRead', 'isRead')
        .addSelect('n.createdAt', 'createdAt')
        .addSelect('r.plantId', 'plantId')
        .addSelect('r.reminderType', 'reminderType')
        .addSelect('p.name', 'plantName')
        .where('n.userId = :userId', { userId })
        .orderBy('n.createdAt', 'DESC')
        .addOrderBy('n.id', 'DESC')
        .offset((page - 1) * pageSize)
        .limit(pageSize)
        .getRawMany<{
          id: number | string;
          title: string;
          content: string;
          isRead: boolean;
          createdAt: Date;
          plantId: number | string | null;
          reminderType: ReminderType | null;
          plantName: string | null;
        }>(),
      this.notifications.countBy({ userId }),
      this.unreadCount(userId),
    ]);
    return {
      items: rows.map((r) => ({
        id: Number(r.id),
        title: r.title,
        content: r.content,
        isRead: r.isRead,
        createdAt: r.createdAt,
        plantId: r.plantId === null ? null : Number(r.plantId),
        reminderType: r.reminderType ?? null,
        plantName: r.plantName ?? null,
      })),
      page,
      pageSize,
      total,
      unreadCount,
    };
  }

  /** N2. */
  unreadCount(userId: number): Promise<number> {
    return this.notifications.countBy({ userId, isRead: false });
  }

  /** N3: đã đọc rồi thì không lỗi. */
  async markRead(userId: number, id: number): Promise<void> {
    const exists = await this.notifications.existsBy({ id, userId });
    if (!exists) throw notificationNotFound();
    await this.notifications.update({ id, userId }, { isRead: true });
  }

  /** N4. */
  async markAllRead(userId: number): Promise<void> {
    await this.notifications.update(
      { userId, isRead: false },
      { isRead: true },
    );
  }
}
