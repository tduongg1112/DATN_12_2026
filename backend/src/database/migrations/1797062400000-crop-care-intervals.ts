import type { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Chu kỳ tưới, bón tham khảo cho 7 loại cây (OQ-120, Dương yêu cầu 12/12; nguồn và cách chọn số
 * ở docs/my_plants/care_interval_research.md). Cùng giá trị với sheet References của
 * `data/data_vie.xlsx`, `data_eng.xlsx`: server production chỉ tự chạy migration khi deploy, không
 * chạy `seed:real`, nên ghi bằng migration để bản deploy có ngay. Ghi đè giá trị đang có.
 */
const INTERVALS: [
  cropCode: string,
  wateringDays: number,
  fertilizingDays: number,
][] = [
  ['RICE', 5, 12],
  ['CORN', 5, 15],
  ['CHILI', 3, 28],
  ['TOMATO', 3, 14],
  ['APPLE', 7, 30],
  ['GRAPE', 7, 30],
  ['POTATO', 7, 21],
];

/** Giá trị trong file dữ liệu trước 12/12 (lúa, ngô, nho để trống). */
const PREVIOUS: [
  cropCode: string,
  wateringDays: number | null,
  fertilizingDays: number | null,
][] = [
  ['RICE', null, null],
  ['CORN', null, null],
  ['CHILI', 7, null],
  ['TOMATO', 7, null],
  ['APPLE', 7, null],
  ['GRAPE', null, null],
  ['POTATO', 7, 14],
];

export class CropCareIntervals1797062400000 implements MigrationInterface {
  name = 'CropCareIntervals1797062400000';

  public async up(q: QueryRunner): Promise<void> {
    await this.apply(q, INTERVALS);
  }

  public async down(q: QueryRunner): Promise<void> {
    await this.apply(q, PREVIOUS);
  }

  private async apply(
    q: QueryRunner,
    rows: [string, number | null, number | null][],
  ): Promise<void> {
    for (const [code, watering, fertilizing] of rows) {
      await q.query(
        `UPDATE crops SET watering_interval_days = $2, fertilizing_interval_days = $3, updated_at = now()
          WHERE code = $1`,
        [code, watering, fertilizing],
      );
    }
  }
}
