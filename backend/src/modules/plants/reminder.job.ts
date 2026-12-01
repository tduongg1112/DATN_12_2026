import {
  Injectable,
  Logger,
  type OnModuleDestroy,
  type OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SchedulerRegistry } from '@nestjs/schedule';
import { DataSource, type EntityManager } from 'typeorm';
import type { EnvironmentVariables } from '../../config/env.validation.js';
import { Notification } from './entities/notification.entity.js';
import { Reminder, type ReminderType } from './entities/reminder.entity.js';
import type { Locale } from '../../common/i18n/locale.js';
import { nextRepeatAfter, reminderNotice } from './reminder-rules.js';

/** TD-28: mỗi lần chạy xử lý tối đa 100 nhắc. */
export const REMINDER_BATCH_LIMIT = 100;
const JOB_NAME = 'reminders';

interface DueRow {
  id: number;
  reminder_type: ReminderType;
  note: string | null;
  next_remind_at: Date;
  repeat_days: number | null;
  user_id: number;
  plant_name: string;
  locale: Locale;
}

/**
 * Job gửi nhắc (my_plants BR-15, TD-28; docs/my_plants/api_my_plants.md J1). Chạy mỗi
 * `REMINDER_JOB_INTERVAL_MINUTES` phút bằng `setInterval` đăng ký ở SchedulerRegistry.
 * Mỗi nhắc một giao dịch nhỏ, khoá `FOR UPDATE SKIP LOCKED` để hai lần chạy (hoặc hai máy
 * chủ) không gửi trùng. Một nhắc lỗi thì giao dịch của nó huỷ, nhắc đó bị bỏ qua tới hết lần
 * chạy, các nhắc khác vẫn gửi (database_design_my_plants mục 3, J1). Chỉ thông báo trong ứng
 * dụng (OQ-09; Dương chốt lại 02/12 ở OQ-82: không email).
 */
@Injectable()
export class ReminderJob implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(ReminderJob.name);
  private running = false;

  constructor(
    private readonly dataSource: DataSource,
    private readonly scheduler: SchedulerRegistry,
    private readonly config: ConfigService<EnvironmentVariables, true>,
  ) {}

  onModuleInit(): void {
    if (!this.config.get('REMINDER_JOB_ENABLED', { infer: true })) return;
    const minutes = this.config.get('REMINDER_JOB_INTERVAL_MINUTES', {
      infer: true,
    });
    const timer = setInterval(() => void this.run(), minutes * 60_000);
    this.scheduler.addInterval(JOB_NAME, timer);
  }

  onModuleDestroy(): void {
    if (this.scheduler.doesExist('interval', JOB_NAME)) {
      this.scheduler.deleteInterval(JOB_NAME);
    }
  }

  /**
   * Gửi các nhắc đến hạn tại `now`. Trả số thông báo đã tạo. Lần chạy trước chưa xong thì bỏ
   * qua. Mỗi lần chạy xét tối đa `REMINDER_BATCH_LIMIT` nhắc, tính cả nhắc lỗi.
   */
  async run(now: Date = new Date()): Promise<number> {
    if (this.running) return 0;
    this.running = true;
    let sent = 0;
    const failed: number[] = [];
    try {
      while (sent + failed.length < REMINDER_BATCH_LIMIT) {
        const outcome = await this.sendOne(now, failed);
        if (!outcome) break;
        if (outcome.sent) sent++;
        else failed.push(outcome.id);
      }
    } catch (error) {
      // Lỗi trước khi chọn được nhắc (vd mất kết nối CSDL): dừng lần chạy này.
      this.logger.error(`Job nhắc việc lỗi: ${String(error)}`);
    } finally {
      this.running = false;
    }
    if (sent > 0) this.logger.log(`Đã gửi ${sent} nhắc việc`);
    if (failed.length > 0) {
      this.logger.error(
        `Bỏ qua ${failed.length} nhắc lỗi ở lần chạy này: ${failed.join(', ')}`,
      );
    }
    return sent;
  }

  /**
   * Một nhắc đến hạn (trừ các nhắc trong `skip`) trong một giao dịch. Hết nhắc thì trả
   * `null`. Lỗi sau khi đã chọn được nhắc thì giao dịch huỷ và trả `{ sent: false }` để lần
   * chạy bỏ qua nhắc đó và đi tiếp.
   */
  private async sendOne(
    now: Date,
    skip: number[],
  ): Promise<{ id: number; sent: boolean } | null> {
    let pickedId: number | null = null;
    try {
      return await this.dataSource.transaction(async (manager) => {
        const [due] = await manager.query<DueRow[]>(
          `SELECT r.id, r.reminder_type, r.note, r.next_remind_at, r.repeat_days,
                  p.user_id, p.name AS plant_name, u.locale
             FROM reminders r
             JOIN plants p ON p.id = r.plant_id
             JOIN users u ON u.id = p.user_id
            WHERE r.is_active AND r.next_remind_at <= $1
              AND NOT (r.id = ANY($2::bigint[]))
            ORDER BY r.next_remind_at, r.id
            LIMIT 1
            FOR UPDATE OF r SKIP LOCKED`,
          [now, skip],
        );
        if (!due) return null;
        pickedId = Number(due.id);
        await this.deliver(manager, due, now);
        return { id: pickedId, sent: true };
      });
    } catch (error) {
      if (pickedId === null) throw error;
      this.logger.error(`Nhắc việc ${pickedId} lỗi: ${String(error)}`);
      return { id: pickedId, sent: false };
    }
  }

  /** Tạo thông báo cho nhắc `due` và dời hoặc tắt nhắc, trong giao dịch của `manager`. */
  private async deliver(
    manager: EntityManager,
    due: DueRow,
    now: Date,
  ): Promise<void> {
    // specs_i18n BR-10: viết theo ngôn ngữ của chủ cây lúc gửi.
    const notice = reminderNotice(
      due.reminder_type,
      due.plant_name,
      due.note,
      due.locale,
    );
    await manager.insert(Notification, {
      userId: Number(due.user_id),
      reminderId: Number(due.id),
      title: notice.title,
      content: notice.content,
    });
    await manager.update(
      Reminder,
      { id: Number(due.id) },
      due.repeat_days
        ? {
            lastSentAt: now,
            nextRemindAt: nextRepeatAfter(
              new Date(due.next_remind_at),
              due.repeat_days,
              now,
            ),
          }
        : { lastSentAt: now, isActive: false },
    );
  }
}
