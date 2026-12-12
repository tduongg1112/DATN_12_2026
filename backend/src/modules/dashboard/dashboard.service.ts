import {
  DEFAULT_LOCALE,
  localizedColumn,
  type Locale,
} from '../../common/i18n/locale.js';
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { StorageService } from '../../common/storage/storage.service.js';
import type { ResultType } from '../diagnosis/entities/diagnosis.entity.js';
import {
  changePercent,
  resolveRange,
  roundTo,
  type DashboardRange,
} from './dashboard-range.js';
import type {
  CropRef,
  DashboardDiagnosesQuery,
  DashboardDiagnosisItem,
  DashboardDiagnosisPage,
  DashboardOverview,
  DashboardQuery,
} from './dto/dashboard.dto.js';

/*
 * Lượt được đếm (BR-05, BR-08): `COMPLETED`, `created_at` trong `[from, to)`, **gồm cả lượt
 * đã xoá mềm**. `$1` = from, `$2` = to ở mọi câu dưới đây.
 */
const COUNTED = `d.status = 'COMPLETED' AND d.created_at >= $1 AND d.created_at < $2`;
/** Dự đoán hạng 1 và nhãn của nó (bệnh, độ tin cậy; database-rules mục 5). */
const TOP1 = `JOIN diagnosis_predictions p ON p.diagnosis_id = d.id AND p.rank_no = 1
  JOIN model_labels l ON l.id = p.label_id`;

interface CropRow {
  crop_id: number;
  crop_code: string;
  crop_name: string;
  count: number;
}

interface DiagnosisRow {
  id: number;
  created_at: Date;
  result_type: ResultType;
  processed_image_url: string;
  deleted_at: Date | null;
  probability: number;
  crop_id: number;
  crop_code: string;
  crop_name: string;
  label_type: 'DISEASE' | 'HEALTHY';
  disease_id: number | null;
  disease_name: string | null;
}

const cropOf = (r: CropRow): CropRef => ({
  id: r.crop_id,
  code: r.crop_code,
  name: r.crop_name,
});

/**
 * Dashboard quản trị (docs/dashboard/api_dashboard.md S1, S2; database_design_dashboard.md
 * Q1 → Q9). Mô-đun không có entity: mọi truy vấn là SQL chỉ đọc qua `DataSource` trên bảng
 * của `accounts`, `catalog`, `diagnosis` (TD-08).
 */
@Injectable()
export class DashboardService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly storage: StorageService,
  ) {}

  /** S1: mọi chỉ số của Bảng 4.12 trong khoảng (BR-01, BR-02). Q1 → Q8 chạy song song. */
  async overview(
    query: DashboardQuery,
    now: Date = new Date(),
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<DashboardOverview> {
    const range = resolveRange(query.from, query.to, now, query.tz);
    const [
      newUsers,
      activeUsers,
      totals,
      daily,
      byCrop,
      top,
      version,
      content,
    ] = await Promise.all([
      this.newUsers(range),
      this.activeUsers(range),
      this.totals(range),
      this.daily(range),
      this.byCrop(range, locale),
      this.topDiseases(range, locale),
      this.modelVersion(),
      this.publishedByCrop(locale),
    ]);

    return {
      range: {
        from: range.from.toISOString(),
        to: range.to.toISOString(),
        previousFrom: range.previousFrom.toISOString(),
        tz: range.tz,
      },
      users: {
        newUsers: {
          current: newUsers.current,
          previous: newUsers.previous,
          changePercent: changePercent(newUsers.current, newUsers.previous),
        },
        activeUsers,
      },
      diagnoses: {
        total: totals.total,
        daily,
        byResult: {
          DISEASE: totals.disease,
          HEALTHY: totals.healthy,
          UNCERTAIN: totals.uncertain,
        },
        byCrop: byCrop.map((r) => ({ crop: cropOf(r), count: r.count })),
        topDiseases: top,
      },
      model: {
        avgConfidence: roundTo(totals.avg_confidence, 4),
        uncertainRate:
          totals.total === 0
            ? null
            : roundTo(totals.uncertain / totals.total, 4),
        avgResponseMs:
          totals.avg_response_ms === null
            ? null
            : Math.round(totals.avg_response_ms),
        modelVersion: version,
      },
      content: {
        publishedTotal: content.reduce((sum, r) => sum + r.count, 0),
        publishedByCrop: content.map((r) => ({
          crop: cropOf(r),
          count: r.count,
        })),
      },
    };
  }

  /**
   * S2 (Q9): lượt trong khoảng, mới nhất trước; lọc dạng kết quả, loại cây, bệnh hạng 1.
   * Link từ bảng "Bệnh phát hiện nhiều nhất" gửi kèm `resultType=DISEASE` (OQ-105); `diseaseId`
   * một mình gồm cả lượt "Chưa xác định" có hạng 1 là bệnh đó.
   */
  async diagnoses(
    query: DashboardDiagnosesQuery,
    now: Date = new Date(),
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<DashboardDiagnosisPage> {
    const range = resolveRange(query.from, query.to, now, query.tz);
    const params: unknown[] = [range.from, range.to];
    const filters: string[] = [];
    if (query.resultType) {
      params.push(query.resultType);
      filters.push(`d.result_type = $${params.length}`);
    }
    if (query.cropId !== undefined) {
      params.push(query.cropId);
      filters.push(`d.crop_id = $${params.length}`);
    }
    if (query.diseaseId !== undefined) {
      params.push(query.diseaseId);
      filters.push(`l.disease_id = $${params.length}`);
    }
    const from = `FROM diagnoses d ${TOP1}
      JOIN crops c ON c.id = d.crop_id
      LEFT JOIN diseases ds ON ds.id = l.disease_id
      WHERE ${[COUNTED, ...filters].join(' AND ')}`;

    const pageParams = [
      ...params,
      query.pageSize,
      (query.page - 1) * query.pageSize,
    ];
    const [[count], rows] = await Promise.all([
      this.dataSource.query<{ total: number }[]>(
        `SELECT COUNT(*) AS total ${from}`,
        params,
      ),
      this.dataSource.query<DiagnosisRow[]>(
        `SELECT d.id, d.created_at, d.result_type, d.processed_image_url, d.deleted_at,
                p.probability::float8 AS probability,
                c.id AS crop_id, c.code AS crop_code, ${localizedColumn('c', 'name', locale)} AS crop_name,
                l.label_type, ds.id AS disease_id,
                ${localizedColumn('ds', 'name', locale)} AS disease_name
         ${from}
         ORDER BY d.created_at DESC, d.id DESC
         LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
        pageParams,
      ),
    ]);

    return {
      items: await Promise.all(rows.map((r) => this.toItem(r))),
      page: query.page,
      pageSize: query.pageSize,
      total: count.total,
    };
  }

  private async toItem(r: DiagnosisRow): Promise<DashboardDiagnosisItem> {
    const deleted = r.deleted_at !== null;
    return {
      id: r.id,
      createdAt: r.created_at,
      resultType: r.result_type,
      probability: r.probability,
      crop: { id: r.crop_id, code: r.crop_code, name: r.crop_name },
      topLabel: {
        labelType: r.label_type,
        disease:
          r.disease_id === null
            ? null
            : { id: r.disease_id, name: r.disease_name ?? '' },
      },
      // Lượt người dùng đã xoá: không trả ảnh (history BR-09, OQ-64).
      imageUrl: deleted
        ? null
        : await this.storage.resolveUrl(r.processed_image_url),
      deleted,
    };
  }

  /** Q1: tài khoản USER mới, kỳ này và kỳ trước (OQ-62). */
  private async newUsers(
    r: DashboardRange,
  ): Promise<{ current: number; previous: number }> {
    const [row] = await this.dataSource.query<
      { current: number; previous: number }[]
    >(
      `SELECT COUNT(*) FILTER (WHERE created_at >= $1 AND created_at < $2) AS current,
              COUNT(*) FILTER (WHERE created_at >= $3 AND created_at < $1) AS previous
         FROM users
        WHERE role = 'USER' AND created_at >= $3 AND created_at < $2`,
      [r.from, r.to, r.previousFrom],
    );
    return row;
  }

  /** Q2: tài khoản USER khác nhau có ít nhất một lượt được đếm. */
  private async activeUsers(r: DashboardRange): Promise<number> {
    const [row] = await this.dataSource.query<{ n: number }[]>(
      `SELECT COUNT(DISTINCT d.user_id) AS n
         FROM diagnoses d
         JOIN users u ON u.id = d.user_id AND u.role = 'USER'
        WHERE ${COUNTED}`,
      [r.from, r.to],
    );
    return row.n;
  }

  /** Q3: tổng, theo dạng kết quả, độ tin cậy TB (hạng 1), thời gian phản hồi TB (BR-04). */
  private async totals(r: DashboardRange): Promise<{
    total: number;
    disease: number;
    healthy: number;
    uncertain: number;
    avg_confidence: number | null;
    avg_response_ms: number | null;
  }> {
    const [row] = await this.dataSource.query<
      {
        total: number;
        disease: number;
        healthy: number;
        uncertain: number;
        avg_confidence: number | null;
        avg_response_ms: number | null;
      }[]
    >(
      `SELECT COUNT(*) AS total,
              COUNT(*) FILTER (WHERE d.result_type = 'DISEASE') AS disease,
              COUNT(*) FILTER (WHERE d.result_type = 'HEALTHY') AS healthy,
              COUNT(*) FILTER (WHERE d.result_type = 'UNCERTAIN') AS uncertain,
              AVG(p.probability)::float8 AS avg_confidence,
              AVG(EXTRACT(EPOCH FROM (d.completed_at - d.created_at)) * 1000)::float8
                AS avg_response_ms
         FROM diagnoses d ${TOP1}
        WHERE ${COUNTED}`,
      [r.from, r.to],
    );
    return row;
  }

  /** Q4: số lượt theo từng ngày của khoảng, chia ngày theo `tz`; ngày không có lượt là 0. */
  private daily(r: DashboardRange): Promise<{ date: string; count: number }[]> {
    return this.dataSource.query<{ date: string; count: number }[]>(
      `SELECT to_char(g.day, 'YYYY-MM-DD') AS date, COALESCE(x.n, 0) AS count
         FROM generate_series(
                date_trunc('day', $1::timestamptz AT TIME ZONE $3::text),
                date_trunc('day', ($2::timestamptz - interval '1 microsecond') AT TIME ZONE $3::text),
                interval '1 day'
              ) AS g(day)
         LEFT JOIN (
                SELECT date_trunc('day', d.created_at AT TIME ZONE $3::text) AS day,
                       COUNT(*) AS n
                  FROM diagnoses d
                 WHERE ${COUNTED}
                 GROUP BY 1
              ) x ON x.day = g.day
        ORDER BY g.day`,
      [r.from, r.to, r.tz],
    );
  }

  /** Q5: theo loại cây; mọi loại cây đang hiện (kể cả 0) và loại cây đang ẩn nếu có lượt. */
  private byCrop(r: DashboardRange, locale: Locale): Promise<CropRow[]> {
    return this.dataSource.query<CropRow[]>(
      `SELECT c.id AS crop_id, c.code AS crop_code, ${localizedColumn('c', 'name', locale)} AS crop_name,
              COUNT(d.id) AS count
         FROM crops c
         LEFT JOIN diagnoses d ON d.crop_id = c.id AND ${COUNTED}
        GROUP BY c.id
       HAVING c.status = 'ACTIVE' OR COUNT(d.id) > 0
        ORDER BY c.id`,
      [r.from, r.to],
    );
  }

  /**
   * Q6: tối đa 5 bệnh theo số lượt `DISEASE` (bệnh của nhãn hạng 1); bằng nhau phá hoà theo
   * tên tiếng Việt (`ds.name`) rồi `ds.id` để tập 5 bệnh giống nhau giữa VI và EN (OQ-110).
   */
  private async topDiseases(
    r: DashboardRange,
    locale: Locale,
  ): Promise<DashboardOverview['diagnoses']['topDiseases']> {
    const diseaseName = localizedColumn('ds', 'name', locale);
    const rows = await this.dataSource.query<
      (CropRow & { disease_id: number; disease_name: string })[]
    >(
      `SELECT ds.id AS disease_id, ${diseaseName} AS disease_name,
              c.id AS crop_id, c.code AS crop_code, ${localizedColumn('c', 'name', locale)} AS crop_name,
              COUNT(*) AS count
         FROM diagnoses d ${TOP1}
         JOIN diseases ds ON ds.id = l.disease_id
         JOIN crops c ON c.id = ds.crop_id
        WHERE ${COUNTED} AND d.result_type = 'DISEASE'
        GROUP BY ds.id, c.id
        ORDER BY count DESC, ds.name, ds.id
        LIMIT 5`,
      [r.from, r.to],
    );
    return rows.map((row) => ({
      disease: { id: row.disease_id, name: row.disease_name },
      crop: cropOf(row),
      count: row.count,
    }));
  }

  /** Q7: phiên bản mô hình của lượt `COMPLETED` mới nhất, không theo khoảng (OQ-63). */
  private async modelVersion(): Promise<string | null> {
    const [row] = await this.dataSource.query<{ model_version: string }[]>(
      `SELECT model_version FROM diagnoses
        WHERE status = 'COMPLETED'
        ORDER BY completed_at DESC, id DESC
        LIMIT 1`,
    );
    return row?.model_version ?? null;
  }

  /** Q8: số bệnh công khai theo loại cây, mọi loại cây, theo danh mục hiện tại (OQ-63). */
  private publishedByCrop(locale: Locale): Promise<CropRow[]> {
    return this.dataSource.query<CropRow[]>(
      `SELECT c.id AS crop_id, c.code AS crop_code, ${localizedColumn('c', 'name', locale)} AS crop_name,
              COUNT(ds.id) FILTER (WHERE ds.status = 'PUBLISHED') AS count
         FROM crops c
         LEFT JOIN diseases ds ON ds.crop_id = c.id
        GROUP BY c.id
        ORDER BY c.id`,
    );
  }
}
