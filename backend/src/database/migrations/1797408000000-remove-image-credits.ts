import type { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Bỏ thông tin nguồn ảnh khỏi dữ liệu hiển thị (OQ-121, Dương yêu cầu 16/12, thay OQ-73 và OQ-95):
 * - đuôi " · Ảnh: <tác giả>, <giấy phép>" ("Photo: …") của chú thích ảnh bệnh;
 * - dòng cuối "Ảnh: …" ("Photo: …") của mô tả loại cây;
 * - phần nhắc tên bộ ảnh (PlantVillage, IRRI) trong câu chú thích.
 * Kết quả trùng với `data/data_vie.xlsx`, `data_eng.xlsx`. Ghi bằng migration vì deploy chỉ tự chạy
 * migration, không chạy `seed:real`. Phần chữ quản trị viên tự viết được giữ nguyên.
 */
export class RemoveImageCredits1797408000000 implements MigrationInterface {
  name = 'RemoveImageCredits1797408000000';

  public async up(q: QueryRunner): Promise<void> {
    await this.strip(q, 'disease_images', 'caption', [
      [' · Ảnh: .*$', ''],
      ['(, ảnh [^,]*(PlantVillage|IRRI)| trong bộ ảnh PlantVillage)\\.$', '.'],
    ]);
    await this.strip(q, 'disease_images', 'caption_en', [
      [' · Photo: .*$', ''],
      ['; (PlantVillage|IRRI) [^;]*\\.$', '.'],
    ]);
    await this.strip(q, 'crops', 'description', [['\\nẢnh: [^\\n]*$', '']]);
    await this.strip(q, 'crops', 'description_en', [
      ['\\nPhoto: [^\\n]*$', ''],
    ]);
  }

  /** Không khôi phục: tác giả và giấy phép từng ảnh còn ở sheet References của hai file dữ liệu. */
  public async down(): Promise<void> {}

  private async strip(
    q: QueryRunner,
    table: 'disease_images' | 'crops',
    column: string,
    rules: [pattern: string, replacement: string][],
  ): Promise<void> {
    for (const [pattern, replacement] of rules) {
      await q.query(
        `UPDATE ${table} SET ${column} = regexp_replace(${column}, $1, $2) WHERE ${column} ~ $1`,
        [pattern, replacement],
      );
    }
  }
}
