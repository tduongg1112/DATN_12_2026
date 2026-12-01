import type { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Đặt lịch nhắc và "Bị bệnh lại" (CR `my_plants` 01/12, OQ-83 → OQ-85; docs/my_plants/database_design_my_plants.md mục 4).
 * - `reminders.reminder_type` thêm `TREATMENT` ("Phun, bôi thuốc").
 * - `plant_logs.status_after` nhận thêm `DISEASED`: người dùng chọn "Bị bệnh lại" khi cây đã khỏi.
 * - Điền `diseases.recheck_days` cho 26 bệnh của dữ liệu thật (Claude đề xuất, Dương cho làm
 *   01/12). Chỉ điền ô đang trống, không ghi đè giá trị quản trị viên đã sửa. CSDL mới (chưa có
 *   bệnh lúc chạy migration) nhận cùng giá trị từ `data/data_vie.xlsx` khi chạy `seed:real`.
 */
const RECHECK_DAYS: [cropCode: string, disease: string, days: number][] = [
  ['RICE', 'Sọc lá vi khuẩn trên lúa', 5],
  ['RICE', 'Cháy lá dạng vằn trên lúa (leaf scald)', 7],
  ['RICE', 'Đốm than đen trên lá lúa (leaf smut)', 10],
  ['RICE', 'Đốm lá Alternaria trên lúa (stackburn)', 10],
  ['RICE', 'Trắng đầu lá lúa', 14],
  ['CORN', 'Gỉ sắt thường trên ngô', 7],
  ['CORN', 'Đốm lá xám trên ngô', 7],
  ['CORN', 'Cháy lá lớn trên ngô', 5],
  ['CHILI', 'Đốm vi khuẩn trên ớt chuông', 5],
  ['TOMATO', 'Đốm vi khuẩn trên cà chua', 5],
  ['TOMATO', 'Đốm vòng sớm trên cà chua', 7],
  ['TOMATO', 'Mốc sương trên cà chua', 3],
  ['TOMATO', 'Mốc lá cà chua', 7],
  ['TOMATO', 'Đốm lá Septoria trên cà chua', 7],
  ['TOMATO', 'Đốm mục tiêu trên cà chua', 5],
  ['TOMATO', 'Khảm cà chua do ToMV', 7],
  ['TOMATO', 'Xoăn vàng lá cà chua do TYLCV', 5],
  ['TOMATO', 'Nhện đỏ hai chấm trên cà chua', 5],
  ['APPLE', 'Thối đen và đốm mắt ếch trên táo', 10],
  ['APPLE', 'Gỉ sắt trên táo (gỉ sắt táo–bách xù)', 14],
  ['APPLE', 'Ghẻ táo', 7],
  ['GRAPE', 'Thối đen trên nho', 5],
  ['GRAPE', 'Bệnh thân gỗ Esca trên nho', 14],
  ['GRAPE', 'Đốm lá Isariopsis trên nho', 7],
  ['POTATO', 'Đốm vòng sớm trên khoai tây', 7],
  ['POTATO', 'Mốc sương trên khoai tây', 3],
];

export class ReminderSchedule1796176800000 implements MigrationInterface {
  name = 'ReminderSchedule1796176800000';

  public async up(q: QueryRunner): Promise<void> {
    await q.query(
      `ALTER TABLE reminders DROP CONSTRAINT ck_reminders_reminder_type`,
    );
    await q.query(
      `ALTER TABLE reminders ADD CONSTRAINT ck_reminders_reminder_type CHECK (reminder_type IN ('RECHECK', 'WATERING', 'FERTILIZING', 'TREATMENT', 'OTHER'))`,
    );

    await q.query(
      `ALTER TABLE plant_logs DROP CONSTRAINT ck_plant_logs_content_by_type`,
    );
    await q.query(
      `ALTER TABLE plant_logs ADD CONSTRAINT ck_plant_logs_content_by_type CHECK ((log_type = 'CARE_NOTE' AND content IS NOT NULL AND status_after IS NULL) OR (log_type = 'STATUS_CHANGE' AND status_after IN ('TREATING', 'RECOVERED', 'DISEASED')))`,
    );

    for (const [cropCode, disease, days] of RECHECK_DAYS) {
      await q.query(
        `UPDATE diseases d SET recheck_days = $3
           FROM crops c
          WHERE c.id = d.crop_id AND c.code = $1 AND d.name = $2
            AND d.recheck_days IS NULL`,
        [cropCode, disease, days],
      );
    }
  }

  /**
   * Trả lại ràng buộc cũ. Dữ liệu dùng giá trị mới phải đổi trước: nhắc `TREATMENT` thành
   * `OTHER` (giữ tiêu đề, ghi chú); mốc "Bị bệnh lại" trên dòng thời gian bị xoá. Giữ nguyên
   * `recheck_days` đã điền.
   */
  public async down(q: QueryRunner): Promise<void> {
    await q.query(
      `DELETE FROM plant_logs WHERE log_type = 'STATUS_CHANGE' AND status_after = 'DISEASED'`,
    );
    await q.query(
      `ALTER TABLE plant_logs DROP CONSTRAINT ck_plant_logs_content_by_type`,
    );
    await q.query(
      `ALTER TABLE plant_logs ADD CONSTRAINT ck_plant_logs_content_by_type CHECK ((log_type = 'CARE_NOTE' AND content IS NOT NULL AND status_after IS NULL) OR (log_type = 'STATUS_CHANGE' AND status_after IN ('TREATING', 'RECOVERED')))`,
    );

    await q.query(
      `UPDATE reminders SET reminder_type = 'OTHER' WHERE reminder_type = 'TREATMENT'`,
    );
    await q.query(
      `ALTER TABLE reminders DROP CONSTRAINT ck_reminders_reminder_type`,
    );
    await q.query(
      `ALTER TABLE reminders ADD CONSTRAINT ck_reminders_reminder_type CHECK (reminder_type IN ('RECHECK', 'WATERING', 'FERTILIZING', 'OTHER'))`,
    );
  }
}
