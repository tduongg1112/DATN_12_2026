import { existsSync } from 'node:fs';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { DataSource } from 'typeorm';
import type { EnvironmentVariables } from '../src/config/env.validation.js';
import { configureApp } from '../src/configure-app.js';

/**
 * E2E feature dashboard (UC07, docs/dashboard/api_dashboard.md S1, S2). Chạy trên PostgreSQL
 * thật (`docker compose up -d`, đã chạy migration).
 *
 * Dashboard đếm trên toàn hệ thống, nên dữ liệu của test đặt trong **tháng 3/2001** (CSDL dev
 * không có lượt hay tài khoản nào thời điểm đó): khoảng 01/03 → 07/03/2001 giờ Việt Nam, kỳ
 * trước 22/02 → 28/02. Nhờ vậy mọi chỉ số tính tay được. Riêng phiên bản mô hình (lượt mới
 * nhất toàn hệ thống) và số bệnh công khai (danh mục hiện tại) không theo khoảng, nên chỉ so
 * với CSDL. Dữ liệu mang tiền tố của lần chạy, xoá ở afterAll.
 */
const RUN = Date.now();
const P = `E2E-DASH ${RUN}`;
const EMAIL_PREFIX = `e2e-dash-${RUN}`;
const LP = `E2E_DASH_${RUN}`;
const FROM = '2001-03-01T00:00:00+07:00';
const TO = '2001-03-08T00:00:00+07:00';
const VN = (local: string) => new Date(`${local}+07:00`);

const MSG = {
  INVALID: 'Dữ liệu không hợp lệ',
  RANGE: 'Khoảng thời gian không hợp lệ (tối đa 366 ngày)',
  UNAUTHORIZED: 'Vui lòng đăng nhập',
  FORBIDDEN: 'Bạn không có quyền thực hiện thao tác này',
};

interface Item {
  id: number;
  createdAt: string;
  resultType: string;
  probability: number;
  crop: { id: number; code: string; name: string };
  topLabel: {
    labelType: string;
    disease: { id: number; name: string } | null;
  };
  imageUrl: string | null;
  deleted: boolean;
}

describe('Dashboard (e2e)', () => {
  let app: NestExpressApplication;
  let http: ReturnType<NestExpressApplication['getHttpServer']>;
  let db: DataSource;

  const u1 = { id: 0, token: '' };
  const u2 = { id: 0, token: '' };
  const u3 = { id: 0, token: '' };
  const admin = { id: 0, token: '' };
  /** A đang hiện; B đang ẩn nhưng có lượt; C đang ẩn, không có lượt. */
  const crop = { a: 0, b: 0, c: 0 };
  const disease = { a: 0, b: 0, c: 0, d: 0 };
  const label = { healthyA: 0, a: 0, b: 0, c: 0, d: 0 };
  const dg: Record<string, number> = {};

  const api = (p: string) => `/api/v1${p}`;
  const get = (path: string, query: object, token = admin.token) =>
    request(http)
      .get(api(path))
      .query(query)
      .set('Authorization', `Bearer ${token}`);
  const overview = (query: object = {}) =>
    get('/admin/dashboard', { from: FROM, to: TO, ...query });
  const list = (query: object = {}) =>
    get('/admin/dashboard/diagnoses', { from: FROM, to: TO, ...query });
  const ids = (res: request.Response) =>
    (res.body.items as Item[]).map((i) => i.id);

  async function register(key: string, createdAt: Date) {
    const res = await request(http)
      .post(api('/auth/register'))
      .send({
        fullName: `Người Dùng Dashboard ${key}`,
        email: `${EMAIL_PREFIX}-${key}@example.test`,
        password: 'matkhau1',
        confirmPassword: 'matkhau1',
      })
      .expect(201);
    const token = res.body.accessToken as string;
    const id = Number(app.get(JwtService).decode<{ sub: number }>(token).sub);
    await db.query(`UPDATE users SET created_at = $2 WHERE id = $1`, [
      id,
      createdAt,
    ]);
    return { id, token };
  }

  async function insertDiagnosis(
    key: string,
    o: {
      userId: number;
      cropId: number;
      at: Date;
      status?: 'COMPLETED' | 'FAILED' | 'PROCESSING';
      resultType?: 'DISEASE' | 'HEALTHY' | 'UNCERTAIN';
      top?: [number, number];
      responseMs?: number;
      deleted?: boolean;
    },
  ) {
    const status = o.status ?? 'COMPLETED';
    const completedAt =
      status === 'PROCESSING'
        ? null
        : new Date(o.at.getTime() + (o.responseMs ?? 2000));
    const [row] = await db.query<{ id: number }[]>(
      `INSERT INTO diagnoses (user_id, crop_id, original_image_url, processed_image_url,
         status, result_type, model_version, inference_ms, created_at, completed_at, deleted_at)
       VALUES ($1, $2, $3, $4, $5, $6, 'e2e-dash', 10, $7, $8, $9) RETURNING id`,
      [
        o.userId,
        o.cropId,
        `e2e/${key}-goc.jpg`,
        `e2e/${key}.jpg`,
        status,
        status === 'COMPLETED' ? (o.resultType ?? 'DISEASE') : null,
        o.at,
        completedAt,
        o.deleted ? o.at : null,
      ],
    );
    const id = Number(row.id);
    if (o.top) {
      await db.query(
        `INSERT INTO diagnosis_predictions (diagnosis_id, label_id, probability, rank_no)
         VALUES ($1, $2, $3, 1)`,
        [id, o.top[0], o.top[1]],
      );
    }
    dg[key] = id;
  }

  beforeAll(async () => {
    if (existsSync('.env')) process.loadEnvFile('.env');
    const { AppModule } = await import('../src/app.module.js');
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication<NestExpressApplication>();
    configureApp(app);
    await app.init();
    http = app.getHttpServer();
    db = app.get(DataSource);
    const config =
      app.get<ConfigService<EnvironmentVariables, true>>(ConfigService);

    // u1, u2 tạo trong kỳ; u3 trong kỳ trước; ADMIN trong kỳ nhưng không được đếm (OQ-62).
    Object.assign(u1, await register('u1', VN('2001-03-02T09:00:00')));
    Object.assign(u2, await register('u2', VN('2001-03-06T09:00:00')));
    Object.assign(u3, await register('u3', VN('2001-02-25T09:00:00')));
    const a = await register('admin', VN('2001-03-03T09:00:00'));
    await db.query(`UPDATE users SET role = 'ADMIN' WHERE id = $1`, [a.id]);
    admin.id = a.id;
    admin.token = await app
      .get(JwtService)
      .signAsync(
        { sub: a.id, role: 'ADMIN' },
        { secret: config.get('JWT_ACCESS_SECRET', { infer: true }) },
      );

    const insertCrop = async (key: string, status: 'ACTIVE' | 'HIDDEN') => {
      const [row] = await db.query<{ id: number }[]>(
        `INSERT INTO crops (code, name, status) VALUES ($1, $2, $3) RETURNING id`,
        [`E2ED${RUN}${key}`, `${P} cây ${key}`, status],
      );
      return Number(row.id);
    };
    crop.a = await insertCrop('A', 'ACTIVE');
    crop.b = await insertCrop('B', 'HIDDEN');
    crop.c = await insertCrop('C', 'HIDDEN');

    const insertDisease = async (
      cropId: number,
      name: string,
      status: 'PUBLISHED' | 'DRAFT',
    ) => {
      const [row] = await db.query<{ id: number }[]>(
        `INSERT INTO diseases (crop_id, name, pathogen_group, severity, status, published_at)
         VALUES ($1, $2, 'FUNGUS', 'HIGH', $3, $4) RETURNING id`,
        [cropId, name, status, status === 'PUBLISHED' ? new Date() : null],
      );
      return Number(row.id);
    };
    disease.a = await insertDisease(crop.a, `${P} Bệnh A`, 'PUBLISHED');
    disease.b = await insertDisease(crop.a, `${P} Bệnh B`, 'PUBLISHED');
    disease.c = await insertDisease(crop.b, `${P} Bệnh C`, 'DRAFT');
    disease.d = await insertDisease(crop.a, `${P} Bệnh D`, 'DRAFT');

    const insertLabel = async (
      key: string,
      cropId: number,
      diseaseId: number | null,
    ) => {
      const [row] = await db.query<{ id: number }[]>(
        `INSERT INTO model_labels (class_code, label_type, crop_id, disease_id)
         VALUES ($1, $2, $3, $4) RETURNING id`,
        [`${LP}_${key}`, diseaseId ? 'DISEASE' : 'HEALTHY', cropId, diseaseId],
      );
      return Number(row.id);
    };
    label.healthyA = await insertLabel('healthyA', crop.a, null);
    label.a = await insertLabel('a', crop.a, disease.a);
    label.b = await insertLabel('b', crop.a, disease.b);
    label.c = await insertLabel('c', crop.b, disease.c);
    label.d = await insertLabel('d', crop.a, disease.d);

    // Được đếm (7 lượt). k1 lúc 00:30 giờ VN = 17:30 ngày 28/02 giờ UTC (kiểm chia ngày theo tz).
    const A = crop.a;
    await insertDiagnosis('k1', {
      userId: u1.id,
      cropId: A,
      at: VN('2001-03-01T00:30:00'),
      top: [label.a, 0.95],
    });
    // Người dùng đã xoá: vẫn đếm (BR-05), S2 không trả ảnh.
    await insertDiagnosis('k2', {
      userId: u1.id,
      cropId: A,
      at: VN('2001-03-03T09:00:00'),
      top: [label.a, 0.91],
      deleted: true,
    });
    await insertDiagnosis('k3', {
      userId: u2.id,
      cropId: A,
      at: VN('2001-03-03T15:00:00'),
      top: [label.b, 0.92],
    });
    await insertDiagnosis('k4', {
      userId: u2.id,
      cropId: A,
      at: VN('2001-03-04T08:00:00'),
      top: [label.b, 0.88],
    });
    await insertDiagnosis('k5', {
      userId: u2.id,
      cropId: A,
      at: VN('2001-03-04T09:00:00'),
      top: [label.d, 0.93],
    });
    await insertDiagnosis('k6', {
      userId: u2.id,
      cropId: A,
      at: VN('2001-03-05T10:00:00'),
      resultType: 'HEALTHY',
      top: [label.healthyA, 0.97],
    });
    // Lượt của ADMIN: đếm ở chỉ số chẩn đoán, không đếm ở "Người dùng hoạt động" (OQ-62).
    await insertDiagnosis('k7', {
      userId: admin.id,
      cropId: crop.b,
      at: VN('2001-03-07T23:30:00'),
      resultType: 'UNCERTAIN',
      top: [label.c, 0.4],
      responseMs: 8000,
    });
    // Không đếm: FAILED, PROCESSING (BR-08), đúng `to`, ngay trước `from`.
    await insertDiagnosis('failed', {
      userId: u1.id,
      cropId: A,
      at: VN('2001-03-02T10:00:00'),
      status: 'FAILED',
    });
    await insertDiagnosis('processing', {
      userId: u1.id,
      cropId: A,
      at: VN('2001-03-02T11:00:00'),
      status: 'PROCESSING',
    });
    await insertDiagnosis('atTo', {
      userId: u3.id,
      cropId: A,
      at: VN('2001-03-08T00:00:00'),
      top: [label.a, 0.99],
    });
    await insertDiagnosis('beforeFrom', {
      userId: u3.id,
      cropId: A,
      at: VN('2001-02-28T23:59:59'),
      top: [label.a, 0.99],
    });
  });

  afterAll(async () => {
    if (db) {
      const users = [u1.id, u2.id, u3.id, admin.id].filter(Boolean);
      const crops = [crop.a, crop.b, crop.c].filter(Boolean);
      const run = (sql: string, params: unknown[]) =>
        db.query(sql, params).catch(() => undefined);
      await run(`DELETE FROM diagnoses WHERE user_id = ANY($1)`, [users]);
      await run(`DELETE FROM model_labels WHERE class_code LIKE $1`, [
        `${LP}_%`,
      ]);
      await run(`DELETE FROM diseases WHERE crop_id = ANY($1)`, [crops]);
      await run(`DELETE FROM crops WHERE id = ANY($1)`, [crops]);
      await run(`DELETE FROM users WHERE email LIKE $1`, [`${EMAIL_PREFIX}-%`]);
    }
    await app?.close();
  });

  describe('Phân quyền (specs mục 6)', () => {
    it('chưa đăng nhập: 401', async () => {
      for (const path of ['/admin/dashboard', '/admin/dashboard/diagnoses']) {
        const res = await request(http)
          .get(api(path))
          .query({ from: FROM, to: TO })
          .expect(401);
        expect(res.body.message).toBe(MSG.UNAUTHORIZED);
      }
    });

    it('USER gọi: 403', async () => {
      for (const path of ['/admin/dashboard', '/admin/dashboard/diagnoses']) {
        const res = await get(path, { from: FROM, to: TO }, u1.token).expect(
          403,
        );
        expect(res.body).toMatchObject({
          code: 'FORBIDDEN',
          message: MSG.FORBIDDEN,
        });
      }
    });
  });

  describe('S1. GET /admin/dashboard', () => {
    it('đủ chỉ số Bảng 4.12 trong khoảng, tính tay khớp (BR-02, 04, 05, 08, 09)', async () => {
      const res = await overview({ tz: 'Asia/Ho_Chi_Minh' }).expect(200);
      const body = res.body;

      expect(body.range).toEqual({
        from: '2001-02-28T17:00:00.000Z',
        to: '2001-03-07T17:00:00.000Z',
        previousFrom: '2001-02-21T17:00:00.000Z',
        tz: 'Asia/Ho_Chi_Minh',
      });
      // OQ-62: chỉ tài khoản USER; u3 ở kỳ trước.
      expect(body.users).toEqual({
        newUsers: { current: 2, previous: 1, changePercent: 100 },
        activeUsers: 2,
      });
      expect(body.diagnoses.total).toBe(7);
      expect(body.diagnoses.byResult).toEqual({
        DISEASE: 5,
        HEALTHY: 1,
        UNCERTAIN: 1,
      });
      expect(body.diagnoses.daily).toEqual([
        { date: '2001-03-01', count: 1 },
        { date: '2001-03-02', count: 0 },
        { date: '2001-03-03', count: 2 },
        { date: '2001-03-04', count: 2 },
        { date: '2001-03-05', count: 1 },
        { date: '2001-03-06', count: 0 },
        { date: '2001-03-07', count: 1 },
      ]);
      // Bằng số lượt thì theo tên (OQ-63); bệnh của lượt UNCERTAIN không tính.
      expect(body.diagnoses.topDiseases).toEqual([
        {
          disease: { id: disease.a, name: `${P} Bệnh A` },
          crop: { id: crop.a, code: `E2ED${RUN}A`, name: `${P} cây A` },
          count: 2,
        },
        {
          disease: { id: disease.b, name: `${P} Bệnh B` },
          crop: { id: crop.a, code: `E2ED${RUN}A`, name: `${P} cây A` },
          count: 2,
        },
        {
          disease: { id: disease.d, name: `${P} Bệnh D` },
          crop: { id: crop.a, code: `E2ED${RUN}A`, name: `${P} cây A` },
          count: 1,
        },
      ]);
      // (0,95 + 0,91 + 0,92 + 0,88 + 0,93 + 0,97 + 0,40) / 7; (6 × 2000 + 8000) / 7.
      expect(body.model).toMatchObject({
        avgConfidence: 0.8514,
        uncertainRate: 0.1429,
        avgResponseMs: 2857,
      });
    });

    it('phân bố loại cây: cây đang hiện kể cả 0 lượt, cây đang ẩn chỉ khi có lượt (OQ-63)', async () => {
      const res = await overview().expect(200);
      const mine = (
        res.body.diagnoses.byCrop as { crop: { id: number }; count: number }[]
      ).filter((x) => [crop.a, crop.b, crop.c].includes(x.crop.id));
      expect(mine).toEqual([
        { crop: expect.objectContaining({ id: crop.a }), count: 6 },
        { crop: expect.objectContaining({ id: crop.b }), count: 1 },
      ]);
      const ids = (res.body.diagnoses.byCrop as { crop: { id: number } }[]).map(
        (x) => x.crop.id,
      );
      expect(ids).toEqual([...ids].sort((x, y) => x - y));
    });

    it('chia ngày theo tz: UTC thì lượt 00:30 giờ VN rơi vào 28/02', async () => {
      const res = await overview({ tz: 'UTC' }).expect(200);
      expect(res.body.diagnoses.daily).toEqual([
        { date: '2001-02-28', count: 1 },
        { date: '2001-03-01', count: 0 },
        { date: '2001-03-02', count: 0 },
        { date: '2001-03-03', count: 2 },
        { date: '2001-03-04', count: 2 },
        { date: '2001-03-05', count: 1 },
        { date: '2001-03-06', count: 0 },
        { date: '2001-03-07', count: 1 },
      ]);
    });

    it('phiên bản mô hình và số bệnh công khai không theo khoảng (OQ-63)', async () => {
      const res = await overview().expect(200);
      const [latest] = await db.query<{ model_version: string }[]>(
        `SELECT model_version FROM diagnoses WHERE status = 'COMPLETED'
          ORDER BY completed_at DESC, id DESC LIMIT 1`,
      );
      expect(res.body.model.modelVersion).toBe(latest.model_version);

      const byCrop = res.body.content.publishedByCrop as {
        crop: { id: number };
        count: number;
      }[];
      expect(byCrop.filter((x) => x.crop.id === crop.a)[0].count).toBe(2);
      expect(byCrop.filter((x) => x.crop.id === crop.b)[0].count).toBe(0);
      // Mọi loại cây, kể cả loại đang ẩn không có bệnh công khai.
      expect(byCrop.filter((x) => x.crop.id === crop.c)[0].count).toBe(0);
      expect(res.body.content.publishedTotal).toBe(
        byCrop.reduce((sum, x) => sum + x.count, 0),
      );
    });

    it('khoảng không có lượt (BR-06): đủ cấu trúc, số 0, trung bình null', async () => {
      const res = await overview({
        from: '2000-01-01T00:00:00+07:00',
        to: '2000-01-04T00:00:00+07:00',
      }).expect(200);
      expect(res.body.diagnoses).toMatchObject({
        total: 0,
        daily: [
          { date: '2000-01-01', count: 0 },
          { date: '2000-01-02', count: 0 },
          { date: '2000-01-03', count: 0 },
        ],
        byResult: { DISEASE: 0, HEALTHY: 0, UNCERTAIN: 0 },
        topDiseases: [],
      });
      expect(res.body.model).toMatchObject({
        avgConfidence: null,
        uncertainRate: null,
        avgResponseMs: null,
      });
      expect(res.body.users.newUsers).toEqual({
        current: 0,
        previous: 0,
        changePercent: null,
      });
      const mine = (
        res.body.diagnoses.byCrop as { crop: { id: number }; count: number }[]
      ).filter((x) => [crop.a, crop.b].includes(x.crop.id));
      expect(mine).toEqual([
        { crop: expect.objectContaining({ id: crop.a }), count: 0 },
      ]);
    });

    it.each([
      ['from bằng to', { from: FROM, to: FROM }],
      ['to trước from', { from: TO, to: FROM }],
      [
        'quá 366 ngày',
        { from: '2000-01-01T00:00:00Z', to: '2001-01-02T00:00:00Z' },
      ],
      [
        'from sau hiện tại',
        { from: '2999-01-01T00:00:00Z', to: '2999-01-02T00:00:00Z' },
      ],
      [
        'to sau 00:00 ngày mai (OQ-106)',
        {
          from: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          to: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        },
      ],
    ])('%s: 400 DASHBOARD_RANGE_INVALID', async (_name, query) => {
      for (const path of ['/admin/dashboard', '/admin/dashboard/diagnoses']) {
        const res = await get(path, query).expect(400);
        expect(res.body).toEqual({
          statusCode: 400,
          code: 'DASHBOARD_RANGE_INVALID',
          message: MSG.RANGE,
        });
      }
    });

    it.each([
      ['thiếu from', { from: undefined }, 'from'],
      ['from không có múi giờ', { from: '2001-03-01T00:00:00' }, 'from'],
      ['tz không tồn tại', { tz: 'Mars/Olympus' }, 'tz'],
    ])('%s: 400 VALIDATION_ERROR', async (_name, query, field) => {
      const res = await overview(query).expect(400);
      expect(res.body).toMatchObject({
        code: 'VALIDATION_ERROR',
        message: MSG.INVALID,
        errors: [{ field, message: MSG.INVALID }],
      });
    });
  });

  describe('S2. GET /admin/dashboard/diagnoses', () => {
    it('mọi lượt được đếm, mới nhất trước; không có thông tin người dùng (OQ-64)', async () => {
      const res = await list().expect(200);
      expect(res.body).toMatchObject({ page: 1, pageSize: 20, total: 7 });
      expect(ids(res)).toEqual(
        ['k7', 'k6', 'k5', 'k4', 'k3', 'k2', 'k1'].map((k) => dg[k]),
      );
      const item = (res.body.items as Item[])[0];
      expect(Object.keys(item).sort()).toEqual(
        [
          'createdAt',
          'crop',
          'deleted',
          'id',
          'imageUrl',
          'probability',
          'resultType',
          'topLabel',
        ].sort(),
      );
    });

    it('lọc "Chưa xác định": dự đoán hạng 1 của mô hình, có ảnh', async () => {
      const res = await list({ resultType: 'UNCERTAIN' }).expect(200);
      expect(res.body.total).toBe(1);
      expect(res.body.items[0]).toMatchObject({
        id: dg.k7,
        resultType: 'UNCERTAIN',
        probability: 0.4,
        crop: { id: crop.b },
        topLabel: {
          labelType: 'DISEASE',
          disease: { id: disease.c, name: `${P} Bệnh C` },
        },
        deleted: false,
      });
      expect(res.body.items[0].imageUrl).toMatch(/e2e\/k7\.jpg$/);
    });

    it('lọc bệnh: lượt đã xoá vẫn có, không có ảnh (BR-05, history BR-09); kèm resultType=DISEASE bỏ UNCERTAIN (OQ-105)', async () => {
      const res = await list({ diseaseId: disease.a }).expect(200);
      expect(ids(res)).toEqual([dg.k2, dg.k1]);
      expect(res.body.items[0]).toMatchObject({
        imageUrl: null,
        deleted: true,
      });
      expect(res.body.items[1].imageUrl).toMatch(/e2e\/k1\.jpg$/);

      const cAll = await list({ diseaseId: disease.c }).expect(200);
      expect(cAll.body.total).toBe(1);
      const cDiseaseOnly = await list({
        diseaseId: disease.c,
        resultType: 'DISEASE',
      }).expect(200);
      expect(cDiseaseOnly.body.total).toBe(0);
    });

    it('lọc loại cây, lượt khoẻ mạnh không có bệnh, phân trang', async () => {
      const byCrop = await list({ cropId: crop.a }).expect(200);
      expect(byCrop.body.total).toBe(6);
      const healthy = (byCrop.body.items as Item[]).find((i) => i.id === dg.k6);
      expect(healthy?.topLabel).toEqual({
        labelType: 'HEALTHY',
        disease: null,
      });

      const page2 = await list({ page: 2, pageSize: 2 }).expect(200);
      expect(page2.body).toMatchObject({ page: 2, pageSize: 2, total: 7 });
      expect(ids(page2)).toEqual([dg.k5, dg.k4]);
    });

    it('tham số sai: 400 VALIDATION_ERROR (gồm tz ở S2, OQ-106)', async () => {
      const res = await list({
        resultType: 'FAILED',
        pageSize: 51,
        tz: 'Mars/Olympus',
      }).expect(400);
      expect(res.body.code).toBe('VALIDATION_ERROR');
      expect(
        (res.body.errors as { field: string }[]).map((e) => e.field).sort(),
      ).toEqual(['pageSize', 'resultType', 'tz']);
    });
  });
});
