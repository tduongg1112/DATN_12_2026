import type { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Song ngữ Việt – Anh (OQ-75, OQ-76, Dương chốt 01/12; docs/i18n/database_design_i18n.md mục 4).
 * - `users.locale`: ngôn ngữ giao diện đã chọn; tài khoản đã có nhận `vi` từ DEFAULT.
 * - 11 cột `*_en` (bản tiếng Anh) ở `crops`, `diseases`, `disease_images`, cho phép NULL:
 *   NULL thì API trả bản tiếng Việt ở cột gốc.
 * - Tên tiếng Anh không trùng như tên tiếng Việt (specs_i18n BR-13).
 */
export class BilingualContent1796169600000 implements MigrationInterface {
  name = 'BilingualContent1796169600000';

  public async up(q: QueryRunner): Promise<void> {
    await q.query(
      `ALTER TABLE users ADD COLUMN locale VARCHAR(2) NOT NULL DEFAULT 'vi'`,
    );
    await q.query(
      `ALTER TABLE users ADD CONSTRAINT ck_users_locale CHECK (locale IN ('vi', 'en'))`,
    );

    await q.query(`ALTER TABLE crops ADD COLUMN name_en VARCHAR(100) NULL`);
    await q.query(`ALTER TABLE crops ADD COLUMN description_en TEXT NULL`);
    await q.query(`ALTER TABLE crops ADD COLUMN care_guide_en TEXT NULL`);
    await q.query(
      `ALTER TABLE crops ADD CONSTRAINT uq_crops_name_en UNIQUE (name_en)`,
    );

    await q.query(`ALTER TABLE diseases ADD COLUMN name_en VARCHAR(150) NULL`);
    await q.query(
      `ALTER TABLE diseases ADD COLUMN pathogen_en VARCHAR(150) NULL`,
    );
    await q.query(
      `ALTER TABLE diseases ADD COLUMN summary_en VARCHAR(500) NULL`,
    );
    await q.query(`ALTER TABLE diseases ADD COLUMN symptoms_en TEXT NULL`);
    await q.query(`ALTER TABLE diseases ADD COLUMN causes_en TEXT NULL`);
    await q.query(`ALTER TABLE diseases ADD COLUMN prevention_en TEXT NULL`);
    await q.query(`ALTER TABLE diseases ADD COLUMN treatment_en TEXT NULL`);
    await q.query(
      `ALTER TABLE diseases ADD CONSTRAINT uq_diseases_crop_name_en UNIQUE (crop_id, name_en)`,
    );

    await q.query(
      `ALTER TABLE disease_images ADD COLUMN caption_en VARCHAR(255) NULL`,
    );
  }

  public async down(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE disease_images DROP COLUMN caption_en`);

    await q.query(
      `ALTER TABLE diseases DROP CONSTRAINT uq_diseases_crop_name_en`,
    );
    for (const column of [
      'treatment_en',
      'prevention_en',
      'causes_en',
      'symptoms_en',
      'summary_en',
      'pathogen_en',
      'name_en',
    ]) {
      await q.query(`ALTER TABLE diseases DROP COLUMN ${column}`);
    }

    await q.query(`ALTER TABLE crops DROP CONSTRAINT uq_crops_name_en`);
    for (const column of ['care_guide_en', 'description_en', 'name_en']) {
      await q.query(`ALTER TABLE crops DROP COLUMN ${column}`);
    }

    await q.query(`ALTER TABLE users DROP CONSTRAINT ck_users_locale`);
    await q.query(`ALTER TABLE users DROP COLUMN locale`);
  }
}
