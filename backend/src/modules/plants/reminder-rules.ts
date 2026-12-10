import type { ReminderSuggestion } from './dto/plant.dto.js';
import type { Locale } from '../../common/i18n/locale.js';
import type { Severity } from '../catalog/entities/disease.entity.js';
import type { ReminderType } from './entities/reminder.entity.js';

/*
 * Nhắc việc (my_plants BR-14 → BR-18, BR-20; docs/my_plants/template_my_plants.md). Hàm thuần
 * để unit test được.
 */

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * OQ-84 (01/12), OQ-116 (10/12): lịch nhắc mặc định "Kiểm tra lại" sau `diseases.recheck_days`
 * ngày. Số ngày đặt theo mức độ nguy hại (Dương chốt 10/12: Cao 1–3, Trung bình 2–4, Thấp 5–7
 * ngày). Bệnh chưa có số ngày thì lấy mặc định theo mức độ nguy hại ✎ (số giữa của dữ liệu thật).
 */
export const DEFAULT_RECHECK_DAYS_BY_SEVERITY: Record<Severity, number> = {
  HIGH: 2,
  MEDIUM: 3,
  LOW: 5,
};

/** Không xác định được bệnh (vd lượt bệnh đã bị xoá khỏi lịch sử): như mức Trung bình ✎. */
export const DEFAULT_RECHECK_DAYS = DEFAULT_RECHECK_DAYS_BY_SEVERITY.MEDIUM;

/** Bệnh hạng 1 của lượt dùng để đặt lịch nhắc mặc định. */
export interface RecheckSource {
  recheckDays: number | null;
  severity: Severity;
}

/** Số ngày tới mốc "Kiểm tra lại" (BR-20): số của bệnh, không có thì theo mức độ nguy hại. */
export function recheckDaysFor(disease: RecheckSource | null): number {
  if (!disease) return DEFAULT_RECHECK_DAYS;
  return (
    disease.recheckDays ?? DEFAULT_RECHECK_DAYS_BY_SEVERITY[disease.severity]
  );
}

/** OQ-83 (01/12): "Ghi chú (tuỳ chọn)" của lịch nhắc, tối đa 500 ký tự ✎. */
export const REMINDER_NOTE_MAX = 500;

/** OQ-83: thời điểm nhắc trong vòng 365 ngày tới ✎. */
export const REMINDER_MAX_AHEAD_DAYS = 365;

/** `notifications.content` VARCHAR(500). */
const NOTIFICATION_CONTENT_MAX = 500;

/** Tiêu đề lịch nhắc (template mục 1, ✎ OQ-51, OQ-83): không chứa tên cây. */
export const REMINDER_TITLES: Record<ReminderType, string> = {
  RECHECK: 'Kiểm tra lại cây',
  WATERING: 'Tưới nước',
  FERTILIZING: 'Bón phân',
  TREATMENT: 'Phun, bôi thuốc',
  OTHER: 'Việc khác',
};

/** Bản tiếng Anh (docs/i18n/template_i18n.md mục 1). */
export const REMINDER_TITLES_EN: Record<ReminderType, string> = {
  RECHECK: 'Recheck plant',
  WATERING: 'Watering',
  FERTILIZING: 'Fertilizing',
  TREATMENT: 'Spraying or treatment',
  OTHER: 'Other task',
};

/** Tiêu đề lịch nhắc theo ngôn ngữ của người nhận lúc tạo (specs_i18n BR-10, OQ-77). */
export function reminderTitle(type: ReminderType, locale: Locale): string {
  return (locale === 'en' ? REMINDER_TITLES_EN : REMINDER_TITLES)[type];
}

/** Câu thông báo khi nhắc đến hạn, trước khi ghép ghi chú. */
function baseNotice(
  type: ReminderType,
  plant: string,
  locale: Locale,
): { title: string; content: string } {
  if (locale === 'en') {
    switch (type) {
      case 'RECHECK':
        return {
          title: `Time to recheck ${plant}`,
          content: `Take a new photo of ${plant} to track its progress.`,
        };
      case 'WATERING':
        return {
          title: `Time to water ${plant}`,
          content: `${plant} is due for watering.`,
        };
      case 'FERTILIZING':
        return {
          title: `Time to fertilize ${plant}`,
          content: `${plant} is due for fertilizing.`,
        };
      case 'TREATMENT':
        return {
          title: `Time to treat ${plant}`,
          content: `${plant} is due for spraying or treatment.`,
        };
      default:
        return {
          title: `Reminder for ${plant}`,
          content: `You have a reminder for ${plant}.`,
        };
    }
  }
  switch (type) {
    case 'RECHECK':
      return {
        title: `Đến lúc kiểm tra lại ${plant}`,
        content: `Hãy chụp lại ${plant} để theo dõi tiến triển của cây.`,
      };
    case 'WATERING':
      return {
        title: `Đến lịch tưới nước cho ${plant}`,
        content: `Đã đến lịch tưới nước cho ${plant}.`,
      };
    case 'FERTILIZING':
      return {
        title: `Đến lịch bón phân cho ${plant}`,
        content: `Đã đến lịch bón phân cho ${plant}.`,
      };
    case 'TREATMENT':
      return {
        title: `Đến lịch phun, bôi thuốc cho ${plant}`,
        content: `Đã đến lịch phun, bôi thuốc cho ${plant}.`,
      };
    default:
      return {
        title: `Lịch nhắc cho ${plant}`,
        content: `Bạn có một lịch nhắc cho ${plant}.`,
      };
  }
}

/** Cắt chuỗi vừa `max` ký tự, thêm "…" khi bị cắt. */
function fit(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, max - 1)}…`;
}

/**
 * Thông báo khi nhắc đến hạn (template mục 2, ✎ OQ-51, OQ-83), ghép với **tên cây hiện tại**
 * lúc gửi. RECHECK theo C4 UC04 10f: nhắc chụp lại cây để theo dõi tiến triển. Có ghi chú thì
 * nối sau câu chính ("Ghi chú: …"); nội dung vừa cột 500 ký tự.
 */
export function reminderNotice(
  type: ReminderType,
  plantName: string,
  note: string | null = null,
  locale: Locale = 'vi',
): { title: string; content: string } {
  const base = baseNotice(type, plantName, locale);
  const label = locale === 'en' ? 'Note' : 'Ghi chú';
  const content = note ? `${base.content} ${label}: ${note}` : base.content;
  return {
    title: base.title,
    content: fit(content, NOTIFICATION_CONTENT_MAX),
  };
}

/** Thời điểm sau `days` ngày tính từ `from`. */
export function addDays(from: Date, days: number): Date {
  return new Date(from.getTime() + days * DAY_MS);
}

/**
 * Mốc kế tiếp của nhắc lặp (BR-15, TD-28): cộng `repeatDays` cho tới khi sau `now`. Máy
 * tắt lâu, trễ nhiều chu kỳ thì chỉ nhảy tới chu kỳ kế tiếp, không gửi dồn.
 */
export function nextRepeatAfter(
  current: Date,
  repeatDays: number,
  now: Date,
): Date {
  const period = repeatDays * DAY_MS;
  const behind = now.getTime() - current.getTime();
  const steps = behind < 0 ? 1 : Math.floor(behind / period) + 1;
  return new Date(current.getTime() + steps * period);
}

/**
 * Thời điểm người dùng chọn cho lịch nhắc (OQ-83): phải sau `now` và trong vòng
 * `REMINDER_MAX_AHEAD_DAYS` ngày. Trả lý do sai, hoặc `null` khi hợp lệ.
 */
export function checkRemindAt(
  remindAt: Date,
  now: Date,
): 'PAST' | 'TOO_FAR' | null {
  if (remindAt.getTime() <= now.getTime()) return 'PAST';
  if (remindAt.getTime() > addDays(now, REMINDER_MAX_AHEAD_DAYS).getTime()) {
    return 'TOO_FAR';
  }
  return null;
}

/** Ứng viên gợi ý tưới, bón trước khi lọc trùng. */
export interface SuggestionInput {
  wateringDays?: number | null;
  fertilizingDays?: number | null;
}

/**
 * Gợi ý nhắc tưới, bón khi tạo cây (BR-16, BR-18): chỉ loại có số ngày, và cây **chưa** có
 * nhắc cùng loại đang bật. Thứ tự: tưới, bón. "Kiểm tra lại" không còn là gợi ý: từ 01/12 hệ
 * thống tự tạo lịch nhắc mặc định (BR-20, OQ-84).
 */
export function buildSuggestions(
  input: SuggestionInput,
  activeTypes: ReadonlySet<ReminderType>,
): ReminderSuggestion[] {
  const candidates: [ReminderSuggestion['type'], number | null | undefined][] =
    [
      ['WATERING', input.wateringDays],
      ['FERTILIZING', input.fertilizingDays],
    ];
  return candidates
    .filter(
      (c): c is [ReminderSuggestion['type'], number] =>
        typeof c[1] === 'number' && c[1] > 0 && !activeTypes.has(c[0]),
    )
    .map(([type, days]) => ({ type, days }));
}
