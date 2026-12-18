import {
  addDays,
  buildSuggestions,
  checkRemindAt,
  DEFAULT_RECHECK_DAYS,
  recheckDaysFor,
  nextRepeatAfter,
  REMINDER_TITLES,
  reminderTitle,
  reminderNotice,
} from './reminder-rules.js';
import { REMINDER_TYPES } from './entities/reminder.entity.js';

const DAY = 24 * 60 * 60 * 1000;

describe('nextRepeatAfter (BR-15, TD-28)', () => {
  const start = new Date('2026-11-01T08:00:00Z');

  it('đến hạn đúng lúc: dời đúng một chu kỳ', () => {
    expect(nextRepeatAfter(start, 2, start)).toEqual(
      new Date(start.getTime() + 2 * DAY),
    );
  });

  it('trễ nhiều chu kỳ (máy tắt lâu): nhảy tới chu kỳ đầu tiên sau hiện tại, không dồn', () => {
    const now = new Date(start.getTime() + 7 * DAY + 1000);
    expect(nextRepeatAfter(start, 2, now)).toEqual(
      new Date(start.getTime() + 8 * DAY),
    );
  });

  it('mốc mới luôn sau hiện tại', () => {
    const now = new Date(start.getTime() + 3 * DAY);
    expect(nextRepeatAfter(start, 3, now).getTime()).toBeGreaterThan(
      now.getTime(),
    );
  });
});

describe('buildSuggestions (BR-16, BR-18)', () => {
  it('chỉ gợi ý tưới, bón có số ngày; thứ tự tưới rồi bón', () => {
    expect(
      buildSuggestions({ wateringDays: 2, fertilizingDays: 14 }, new Set()),
    ).toEqual([
      { type: 'WATERING', days: 2 },
      { type: 'FERTILIZING', days: 14 },
    ]);
    expect(
      buildSuggestions({ wateringDays: null, fertilizingDays: 20 }, new Set()),
    ).toEqual([{ type: 'FERTILIZING', days: 20 }]);
  });

  it('bỏ loại cây đã có nhắc đang bật', () => {
    expect(
      buildSuggestions(
        { wateringDays: 2, fertilizingDays: 14 },
        new Set(['WATERING', 'RECHECK'] as const),
      ),
    ).toEqual([{ type: 'FERTILIZING', days: 14 }]);
  });
});

describe('Lịch nhắc mặc định (BR-20, OQ-84, OQ-116)', () => {
  it('dùng recheck_days của bệnh khi có', () => {
    expect(recheckDaysFor({ recheckDays: 4, severity: 'HIGH' })).toBe(4);
  });

  it('bệnh chưa có recheck_days thì theo mức độ nguy hại: Cao 2, Trung bình 3, Thấp 5', () => {
    expect(recheckDaysFor({ recheckDays: null, severity: 'HIGH' })).toBe(2);
    expect(recheckDaysFor({ recheckDays: null, severity: 'MEDIUM' })).toBe(3);
    expect(recheckDaysFor({ recheckDays: null, severity: 'LOW' })).toBe(5);
  });

  it('không xác định được bệnh thì như mức Trung bình', () => {
    expect(recheckDaysFor(null)).toBe(DEFAULT_RECHECK_DAYS);
    expect(DEFAULT_RECHECK_DAYS).toBe(3);
  });
});

describe('checkRemindAt (OQ-83)', () => {
  const now = new Date('2026-12-01T08:00:00Z');

  it('sau hiện tại và trong 365 ngày: hợp lệ', () => {
    expect(checkRemindAt(new Date(now.getTime() + 60_000), now)).toBeNull();
    expect(checkRemindAt(addDays(now, 365), now)).toBeNull();
  });

  it('bằng hoặc trước hiện tại: PAST', () => {
    expect(checkRemindAt(now, now)).toBe('PAST');
    expect(checkRemindAt(new Date(now.getTime() - 1), now)).toBe('PAST');
  });

  it('quá 365 ngày: TOO_FAR', () => {
    expect(checkRemindAt(new Date(addDays(now, 365).getTime() + 1), now)).toBe(
      'TOO_FAR',
    );
  });
});

describe('Nội dung nhắc (template_my_plants.md)', () => {
  it('tiêu đề nhắc không chứa tên cây, đủ 5 loại', () => {
    expect(REMINDER_TITLES).toEqual({
      RECHECK: 'Kiểm tra lại cây',
      WATERING: 'Tưới nước',
      FERTILIZING: 'Bón phân',
      TREATMENT: 'Phun, bôi thuốc',
      OTHER: 'Việc khác',
    });
  });

  it('thông báo ghép tên cây hiện tại', () => {
    expect(reminderNotice('RECHECK', 'Cà chua ban công')).toEqual({
      title: 'Đến lúc kiểm tra lại Cà chua ban công',
      content: 'Hãy chụp lại Cà chua ban công để theo dõi tiến triển của cây.',
    });
    expect(reminderNotice('TREATMENT', 'Ớt')).toEqual({
      title: 'Đến lịch phun, bôi thuốc cho Ớt',
      content: 'Đã đến lịch phun, bôi thuốc cho Ớt.',
    });
    expect(reminderNotice('OTHER', 'Ớt')).toEqual({
      title: 'Lịch nhắc cho Ớt',
      content: 'Bạn có một lịch nhắc cho Ớt.',
    });
  });

  it('có ghi chú thì nối sau câu chính', () => {
    expect(reminderNotice('WATERING', 'Ớt', 'Tưới gốc, tránh lá').content).toBe(
      'Đã đến lịch tưới nước cho Ớt. Ghi chú: Tưới gốc, tránh lá',
    );
  });

  it('tên dài và ghi chú dài tối đa vẫn vừa cột (tiêu đề 150, nội dung 500)', () => {
    const longName = 'a'.repeat(100);
    for (const type of REMINDER_TYPES) {
      const n = reminderNotice(type, longName, 'b'.repeat(500));
      expect(n.title.length).toBeLessThanOrEqual(150);
      expect(n.content.length).toBeLessThanOrEqual(500);
      expect(n.content.endsWith('…')).toBe(true);
    }
  });

  it('addDays cộng đúng số ngày', () => {
    const t = new Date('2026-11-24T00:00:00Z');
    expect(addDays(t, 3).toISOString()).toBe('2026-11-27T00:00:00.000Z');
  });
});

describe('Bản tiếng Anh (docs/i18n/template_i18n.md, specs_i18n BR-10)', () => {
  it('tiêu đề lịch nhắc theo ngôn ngữ', () => {
    expect(reminderTitle('RECHECK', 'en')).toBe('Recheck plant');
    expect(reminderTitle('TREATMENT', 'en')).toBe('Spraying or treatment');
    expect(reminderTitle('OTHER', 'en')).toBe('Other task');
    expect(reminderTitle('FERTILIZING', 'vi')).toBe('Bón phân');
  });

  it('thông báo đến hạn bằng tiếng Anh, ghép tên cây và ghi chú', () => {
    expect(reminderNotice('RECHECK', 'Balcony tomato', null, 'en')).toEqual({
      title: 'Time to recheck Balcony tomato',
      content: 'Take a new photo of Balcony tomato to track its progress.',
    });
    expect(reminderNotice('FERTILIZING', 'A', 'NPK 16-16-8', 'en')).toEqual({
      title: 'Time to fertilize A',
      content: 'A is due for fertilizing. Note: NPK 16-16-8',
    });
    expect(reminderNotice('TREATMENT', 'A', null, 'en').title).toBe(
      'Time to treat A',
    );
  });

  it('loại "Công việc khác" có câu thông báo chung', () => {
    expect(reminderNotice('OTHER', 'A', null, 'en')).toEqual({
      title: 'Reminder for A',
      content: 'You have a reminder for A.',
    });
  });

  it('nextRepeatAfter khi chưa tới hạn: dời đúng một chu kỳ', () => {
    const start = new Date('2026-11-10T08:00:00Z');
    expect(nextRepeatAfter(start, 2, new Date('2026-11-09T08:00:00Z'))).toEqual(
      new Date(start.getTime() + 2 * DAY),
    );
  });
});
