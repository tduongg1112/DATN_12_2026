import type { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * OQ-71 (Dương chốt 26/11): thêm hai nhóm tác nhân theo dữ liệu thật của nhóm (`data_vie.xlsx`):
 * `OOMYCETE` (nấm noãn, vd Phytophthora infestans) và `NEMATODE` (tuyến trùng, vd Aphelenchoides besseyi).
 * Chỉ nới CHECK, không đổi kiểu cột (`database-rules.md` mục 3: VARCHAR + CHECK).
 */
export class DiseasePathogenGroups1795737600000 implements MigrationInterface {
  name = 'DiseasePathogenGroups1795737600000';

  public async up(q: QueryRunner): Promise<void> {
    await q.query(
      `ALTER TABLE diseases DROP CONSTRAINT ck_diseases_pathogen_group`,
    );
    await q.query(
      `ALTER TABLE diseases ADD CONSTRAINT ck_diseases_pathogen_group CHECK (pathogen_group IN ('FUNGUS', 'BACTERIA', 'VIRUS', 'PEST', 'PHYSIOLOGICAL', 'OOMYCETE', 'NEMATODE'))`,
    );
  }

  public async down(q: QueryRunner): Promise<void> {
    const [row] = (await q.query(
      `SELECT COUNT(*)::int AS count FROM diseases WHERE pathogen_group IN ('OOMYCETE', 'NEMATODE')`,
    )) as { count: number }[];
    if (row.count > 0) {
      throw new Error(
        `Còn ${row.count} bệnh thuộc nhóm OOMYCETE hoặc NEMATODE. Đổi nhóm tác nhân của các bệnh này trước khi revert (OQ-71).`,
      );
    }
    await q.query(
      `ALTER TABLE diseases DROP CONSTRAINT ck_diseases_pathogen_group`,
    );
    await q.query(
      `ALTER TABLE diseases ADD CONSTRAINT ck_diseases_pathogen_group CHECK (pathogen_group IN ('FUNGUS', 'BACTERIA', 'VIRUS', 'PEST', 'PHYSIOLOGICAL'))`,
    );
  }
}
