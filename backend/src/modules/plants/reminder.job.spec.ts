import type { ConfigService } from '@nestjs/config';
import type { SchedulerRegistry } from '@nestjs/schedule';
import type { DataSource } from 'typeorm';
import type { EnvironmentVariables } from '../../config/env.validation.js';
import { ReminderJob } from './reminder.job.js';

interface Row {
  id: number;
  reminder_type: 'RECHECK';
  note: string | null;
  next_remind_at: Date;
  repeat_days: number | null;
  user_id: number;
  plant_name: string;
  locale: 'vi' | 'en';
}

const NOW = new Date('2026-11-29T08:00:00Z');
const row = (id: number): Row => ({
  id,
  reminder_type: 'RECHECK',
  note: null,
  next_remind_at: new Date('2026-11-29T07:00:00Z'),
  repeat_days: null,
  user_id: 7,
  plant_name: `Cây ${id}`,
  locale: 'vi',
});

/**
 * DataSource giả: `query` trả nhắc đến hạn đầu tiên chưa gửi và không nằm trong danh sách bỏ
 * qua (`$2`); `insert` lỗi với nhắc `failingId`; `update` đánh dấu đã gửi (nhắc một lần tắt).
 * Giao dịch lỗi thì không đánh dấu gì (như rollback).
 */
function setup(rows: Row[], failingId: number) {
  const sentIds = new Set<number>();
  const skipsSeen: number[][] = [];
  const manager = {
    query: vi.fn((_sql: string, params: [Date, number[]]) => {
      skipsSeen.push([...params[1]]);
      const due = rows.find(
        (r) => !sentIds.has(r.id) && !params[1].includes(r.id),
      );
      return Promise.resolve(due ? [due] : []);
    }),
    insert: vi.fn((_entity: unknown, value: { reminderId: number }) =>
      value.reminderId === failingId
        ? Promise.reject(new Error('lỗi ghi thông báo'))
        : Promise.resolve(),
    ),
    update: vi.fn((_entity: unknown, where: { id: number }) => {
      sentIds.add(where.id);
      return Promise.resolve();
    }),
  };
  const dataSource = {
    transaction: vi.fn((work: (m: typeof manager) => Promise<unknown>) =>
      work(manager),
    ),
  } as unknown as DataSource;
  const config = { get: () => false } as unknown as ConfigService<
    EnvironmentVariables,
    true
  >;
  const job = new ReminderJob(dataSource, {} as SchedulerRegistry, config);
  return { job, manager, sentIds, skipsSeen };
}

describe('ReminderJob (J1: một nhắc lỗi không chặn các nhắc khác)', () => {
  it('nhắc đầu tiên lỗi: bỏ qua nhắc đó, vẫn gửi các nhắc sau', async () => {
    const { job, sentIds, skipsSeen } = setup([row(1), row(2), row(3)], 1);

    await expect(job.run(NOW)).resolves.toBe(2);

    expect([...sentIds]).toEqual([2, 3]);
    // Sau khi nhắc 1 lỗi, các lần chọn sau đều loại nhắc 1.
    expect(skipsSeen).toEqual([[], [1], [1], [1]]);
  });

  it('không có nhắc lỗi: gửi hết rồi dừng', async () => {
    const { job, sentIds } = setup([row(1), row(2)], -1);

    await expect(job.run(NOW)).resolves.toBe(2);
    expect([...sentIds]).toEqual([1, 2]);
  });

  it('mọi nhắc đều lỗi: không gửi gì, không lặp vô hạn', async () => {
    const { job, manager } = setup([row(5)], 5);

    await expect(job.run(NOW)).resolves.toBe(0);
    expect(manager.query).toHaveBeenCalledTimes(2);
  });

  it('lần chạy trước chưa xong: lần chạy sau bỏ qua, không gửi trùng', async () => {
    const { job, sentIds } = setup([row(1)], -1);

    const [first, second] = await Promise.all([job.run(NOW), job.run(NOW)]);

    expect([first, second]).toEqual([1, 0]);
    expect([...sentIds]).toEqual([1]);
  });

  it('mất kết nối trước khi chọn được nhắc: dừng lần chạy, lần sau chạy lại được', async () => {
    const { job, manager } = setup([row(1)], -1);
    manager.query.mockRejectedValueOnce(new Error('mất kết nối'));

    await expect(job.run(NOW)).resolves.toBe(0);
    await expect(job.run(NOW)).resolves.toBe(1);
  });
});
