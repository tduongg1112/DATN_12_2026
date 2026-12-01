import { existsSync } from 'node:fs';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { DataSource } from 'typeorm';
import type { EnvironmentVariables } from '../src/config/env.validation.js';
import { configureApp } from '../src/configure-app.js';
import { ReminderJob } from '../src/modules/plants/reminder.job.js';

/**
 * E2E feature i18n (song ngữ, docs/i18n/test_case_i18n.md, phần API của P2).
 * Chạy trên PostgreSQL thật (`docker compose up -d`, đã chạy migration `BilingualContent`).
 *
 * Dữ liệu test riêng: 1 loại cây, 1 bệnh công khai có bản tiếng Anh (trừ `symptoms_en` để thử
 * fallback BR-07), 1 ảnh, 1 nhãn, 1 lượt chẩn đoán; mang tiền tố của lần chạy, xoá ở afterAll.
 * Job nhắc việc tắt tự chạy, gọi `ReminderJob.run(now)` trực tiếp như `reminders.e2e-spec.ts`.
 */
const RUN = Date.now();
const P = `E2E-I18N ${RUN}`;
const EMAIL = `e2e-i18n-${RUN}@example.test`;
const LP = `E2E_I18N_${RUN}`;
const DAY = 24 * 60 * 60 * 1000;

const VI = {
  crop: `${P} Lúa`,
  disease: `${P} Sọc lá vi khuẩn`,
  pathogen: 'Xanthomonas (đồng danh X. y)',
  summary: 'Mô tả ngắn',
  symptoms: 'Triệu chứng',
  causes: 'Nguyên nhân',
  prevention: 'Phòng ngừa',
  treatment: 'Cách xử lý',
  caption: 'Chú thích ảnh',
  careGuide: 'Hướng dẫn chăm sóc',
};
const EN = {
  crop: `${P} Rice`,
  disease: `${P} Bacterial leaf streak`,
  pathogen: 'Xanthomonas (synonym X. y)',
  summary: 'Short description',
  causes: 'Causes',
  prevention: 'Prevention',
  treatment: 'Treatment',
  caption: 'Image caption',
  careGuide: 'Care guide',
};

describe('Song ngữ i18n (e2e)', () => {
  let app: NestExpressApplication;
  let http: ReturnType<NestExpressApplication['getHttpServer']>;
  let db: DataSource;
  let job: ReminderJob;
  let userToken: string;
  let adminToken: string;
  let userId: number;
  let cropId: number;
  let diseaseId: number;

  const api = (p: string) => `/api/v1${p}`;
  const get = (p: string, lang?: string, token = userToken) => {
    const req = request(http)
      .get(api(p))
      .set('Authorization', `Bearer ${token}`);
    return lang ? req.set('Accept-Language', lang) : req;
  };

  beforeAll(async () => {
    if (existsSync('.env')) process.loadEnvFile('.env');
    process.env.REMINDER_JOB_ENABLED = 'false';
    const { AppModule } = await import('../src/app.module.js');
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication<NestExpressApplication>();
    configureApp(app);
    await app.init();
    http = app.getHttpServer();
    db = app.get(DataSource);
    job = app.get(ReminderJob);
    const config =
      app.get<ConfigService<EnvironmentVariables, true>>(ConfigService);

    const res = await request(http)
      .post(api('/auth/register'))
      .send({
        fullName: 'Người Dùng Song Ngữ',
        email: EMAIL,
        password: 'matkhau1',
        confirmPassword: 'matkhau1',
      })
      .expect(201);
    userToken = res.body.accessToken as string;
    const jwt = app.get(JwtService);
    userId = Number(jwt.decode<{ sub: number }>(userToken).sub);
    adminToken = await jwt.signAsync(
      { sub: userId, role: 'ADMIN' },
      { secret: config.get('JWT_ACCESS_SECRET', { infer: true }) },
    );

    const [crop] = await db.query<{ id: number }[]>(
      `INSERT INTO crops (code, name, name_en, care_guide, care_guide_en)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [`E2EI${RUN}`, VI.crop, EN.crop, VI.careGuide, EN.careGuide],
    );
    cropId = Number(crop.id);

    // `symptoms_en` để NULL: BR-07 (fallback tiếng Việt).
    const [disease] = await db.query<{ id: number }[]>(
      `INSERT INTO diseases (crop_id, name, name_en, pathogen, pathogen_en, pathogen_group,
         severity, summary, summary_en, symptoms, causes, causes_en, prevention, prevention_en,
         treatment, treatment_en, status, published_at)
       VALUES ($1, $2, $3, $4, $5, 'BACTERIA', 'MEDIUM', $6, $7, $8, $9, $10, $11, $12,
         $13, $14, 'PUBLISHED', now())
       RETURNING id`,
      [
        cropId,
        VI.disease,
        EN.disease,
        VI.pathogen,
        EN.pathogen,
        VI.summary,
        EN.summary,
        VI.symptoms,
        VI.causes,
        EN.causes,
        VI.prevention,
        EN.prevention,
        VI.treatment,
        EN.treatment,
      ],
    );
    diseaseId = Number(disease.id);
    await db.query(
      `INSERT INTO disease_images (disease_id, image_url, caption, caption_en)
       VALUES ($1, 'e2e/i18n.jpg', $2, $3)`,
      [diseaseId, VI.caption, EN.caption],
    );

    const [label] = await db.query<{ id: number }[]>(
      `INSERT INTO model_labels (class_code, label_type, crop_id, disease_id)
       VALUES ($1, 'DISEASE', $2, $3) RETURNING id`,
      [`${LP}_d`, cropId, diseaseId],
    );
    const [diagnosis] = await db.query<{ id: number }[]>(
      `INSERT INTO diagnoses (user_id, crop_id, original_image_url, processed_image_url,
         status, result_type, model_version, inference_ms, created_at, completed_at)
       VALUES ($1, $2, 'e2e/goc.jpg', 'e2e/chinh.jpg', 'COMPLETED', 'DISEASE', 'e2e', 10,
         now(), now())
       RETURNING id`,
      [userId, cropId],
    );
    await db.query(
      `INSERT INTO diagnosis_predictions (diagnosis_id, label_id, probability, rank_no)
       VALUES ($1, $2, 0.95, 1)`,
      [Number(diagnosis.id), Number(label.id)],
    );
  });

  afterAll(async () => {
    if (db) {
      const run = (sql: string, params: unknown[]) =>
        db.query(sql, params).catch(() => undefined);
      await run(`DELETE FROM notifications WHERE user_id = $1`, [userId]);
      await run(`DELETE FROM diagnoses WHERE user_id = $1`, [userId]);
      await run(`DELETE FROM plants WHERE user_id = $1`, [userId]);
      await run(`DELETE FROM model_labels WHERE class_code LIKE $1`, [
        `${LP}_%`,
      ]);
      await run(`DELETE FROM diseases WHERE crop_id = $1`, [cropId]);
      await run(`DELETE FROM crops WHERE id = $1`, [cropId]);
      await run(`DELETE FROM users WHERE email = $1`, [EMAIL]);
    }
    await app?.close();
  });

  // --- Nội dung danh mục (BR-05, BR-07) -------------------------------------------

  describe('Nội dung danh mục theo ngôn ngữ', () => {
    it('TC-I18N-009: L3 bằng tiếng Anh; mã, mức độ, nhóm tác nhân không đổi', async () => {
      const res = await get(`/diseases/${diseaseId}`, 'en').expect(200);
      expect(res.headers['content-language']).toBe('en');
      expect(res.body).toMatchObject({
        name: EN.disease,
        pathogen: EN.pathogen,
        pathogenGroup: 'BACTERIA',
        severity: 'MEDIUM',
        summary: EN.summary,
        causes: EN.causes,
        prevention: EN.prevention,
        treatment: EN.treatment,
        crop: { id: cropId, code: `E2EI${RUN}`, name: EN.crop },
      });
      expect(res.body.images[0].caption).toBe(EN.caption);
    });

    it('TC-I18N-012: trường chưa có bản tiếng Anh thì trả bản tiếng Việt', async () => {
      const res = await get(`/diseases/${diseaseId}`, 'en').expect(200);
      expect(res.body.symptoms).toBe(VI.symptoms);
    });

    it('TC-I18N-010: không gửi header thì tiếng Việt như trước', async () => {
      const res = await get(`/diseases/${diseaseId}`).expect(200);
      expect(res.headers['content-language']).toBe('vi');
      expect(res.body).toMatchObject({
        name: VI.disease,
        pathogen: VI.pathogen,
        summary: VI.summary,
        treatment: VI.treatment,
        crop: { name: VI.crop },
      });
      expect(res.body.images[0].caption).toBe(VI.caption);
    });

    it('TC-I18N-011, 013: L1 đọc header Accept-Language', async () => {
      const nameFor = async (lang: string) => {
        const res = await get('/crops', lang).expect(200);
        return (res.body as { id: number; name: string }[]).find(
          (c) => c.id === cropId,
        )?.name;
      };
      expect(await nameFor('en-US,en;q=0.9')).toBe(EN.crop);
      expect(await nameFor('EN')).toBe(EN.crop);
      expect(await nameFor('fr')).toBe(VI.crop);
      expect(await nameFor('fr,en;q=0.8')).toBe(VI.crop);
      expect(await nameFor('*')).toBe(VI.crop);
    });

    it('L2: thẻ bệnh theo ngôn ngữ', async () => {
      const res = await get(`/diseases?cropId=${cropId}`, 'en').expect(200);
      expect(res.body.items[0]).toMatchObject({
        name: EN.disease,
        summary: EN.summary,
        crop: { name: EN.crop },
      });
    });

    it('D2: kết quả chẩn đoán theo ngôn ngữ', async () => {
      const [row] = await db.query<{ id: number }[]>(
        `SELECT id FROM diagnoses WHERE user_id = $1`,
        [userId],
      );
      const res = await get(`/diagnoses/${row.id}`, 'en').expect(200);
      expect(res.body.crop).toMatchObject({
        name: EN.crop,
        careGuide: EN.careGuide,
      });
      expect(res.body.predictions[0].disease).toMatchObject({
        name: EN.disease,
        summary: EN.summary,
        symptoms: VI.symptoms,
        treatment: EN.treatment,
      });
    });

    it('S1: dashboard trả tên loại cây theo ngôn ngữ', async () => {
      const range = {
        from: new Date(Date.now() - 7 * DAY).toISOString(),
        to: new Date().toISOString(),
      };
      const en = await get('/admin/dashboard', 'en', adminToken)
        .query(range)
        .expect(200);
      expect(JSON.stringify(en.body)).toContain(EN.crop);
      const vi = await get('/admin/dashboard', undefined, adminToken)
        .query(range)
        .expect(200);
      expect(JSON.stringify(vi.body)).toContain(VI.crop);
      expect(JSON.stringify(vi.body)).not.toContain(EN.crop);
    });
  });

  // --- Tìm theo tên (BR-12) -------------------------------------------------------

  describe('Tìm theo tên trên cả hai ngôn ngữ', () => {
    it('TC-I18N-014: L2 tìm bằng tên của ngôn ngữ còn lại', async () => {
      const byEnglish = await get(
        `/diseases?cropId=${cropId}&q=${encodeURIComponent('leaf streak')}`,
        'vi',
      ).expect(200);
      expect(byEnglish.body.items.map((i: { id: number }) => i.id)).toEqual([
        diseaseId,
      ]);
      expect(byEnglish.body.items[0].name).toBe(VI.disease);

      const byVietnamese = await get(
        `/diseases?cropId=${cropId}&q=${encodeURIComponent('sọc lá')}`,
        'en',
      ).expect(200);
      expect(byVietnamese.body.items[0]).toMatchObject({
        id: diseaseId,
        name: EN.disease,
      });
    });

    it('TC-I18N-015: H1 tìm bằng tên tiếng Anh, tên trả theo ngôn ngữ', async () => {
      const res = await get(
        `/diagnoses?q=${encodeURIComponent('leaf streak')}`,
        'en',
      ).expect(200);
      expect(res.body.items).toHaveLength(1);
      expect(res.body.items[0].disease.name).toBe(EN.disease);
      expect(res.body.items[0].crop.name).toBe(EN.crop);
    });

    it('B1: danh sách bệnh quản trị tìm bằng tên tiếng Anh', async () => {
      const res = await get(
        `/admin/diseases?q=${encodeURIComponent(`${RUN} Bacterial`)}`,
        'vi',
        adminToken,
      ).expect(200);
      expect(res.body.items).toHaveLength(1);
      expect(res.body.items[0].name).toBe(VI.disease);
    });
  });

  // --- Câu lỗi (BR-09) ------------------------------------------------------------

  describe('Câu lỗi theo ngôn ngữ', () => {
    const login = (lang?: string) => {
      const req = request(http)
        .post(api('/auth/login'))
        .send({ email: EMAIL, password: 'saimatkhau1' });
      return lang ? req.set('Accept-Language', lang) : req;
    };

    it('TC-I18N-016: lỗi nghiệp vụ bằng tiếng Anh, code giữ nguyên', async () => {
      const res = await login('en').expect(401);
      expect(res.body).toEqual({
        statusCode: 401,
        code: 'AUTH_INVALID_CREDENTIALS',
        message: 'Incorrect email or password',
      });
      expect(res.headers['content-language']).toBe('en');
    });

    it('TC-I18N-018: không gửi header thì câu tiếng Việt đúng specs', async () => {
      const res = await login().expect(401);
      expect(res.body.message).toBe('Email hoặc mật khẩu không đúng');
    });

    it('TC-I18N-017: lỗi validation theo trường bằng tiếng Anh', async () => {
      const res = await request(http)
        .post(api('/auth/register'))
        .set('Accept-Language', 'en')
        .send({
          fullName: 'A',
          password: 'matkhau1',
          confirmPassword: 'matkhau1',
        })
        .expect(400);
      expect(res.body.code).toBe('VALIDATION_ERROR');
      expect(res.body.message).toBe('Invalid data');
      expect(res.body.errors).toContainEqual({
        field: 'email',
        message: 'Please enter your email',
      });
    });
  });

  // --- Ngôn ngữ của tài khoản (BR-04) -----------------------------------------------

  describe('U2 locale', () => {
    it('TC-I18N-021: chưa đăng nhập thì 401', async () => {
      await request(http)
        .patch(api('/users/me'))
        .send({ locale: 'en' })
        .expect(401);
    });

    it('TC-I18N-020: giá trị khác vi, en thì 400 theo trường', async () => {
      const res = await request(http)
        .patch(api('/users/me'))
        .set('Authorization', `Bearer ${userToken}`)
        .set('Accept-Language', 'en')
        .send({ locale: 'fr' })
        .expect(400);
      expect(res.body.errors).toEqual([
        { field: 'locale', message: 'Invalid language' },
      ]);
      const [row] = await db.query<{ locale: string }[]>(
        `SELECT locale FROM users WHERE id = $1`,
        [userId],
      );
      expect(row.locale).toBe('vi');
    });

    it('TC-I18N-019: đổi sang en, họ tên giữ nguyên', async () => {
      const res = await request(http)
        .patch(api('/users/me'))
        .set('Authorization', `Bearer ${userToken}`)
        .send({ locale: 'en' })
        .expect(200);
      expect(res.body).toMatchObject({
        locale: 'en',
        fullName: 'Người Dùng Song Ngữ',
      });
      const me = await get('/users/me').expect(200);
      expect(me.body.locale).toBe('en');
    });
  });

  // --- Câu do hệ thống sinh (BR-10) -----------------------------------------------

  describe('Lịch nhắc và thông báo theo users.locale', () => {
    let plantId: number;

    beforeAll(async () => {
      await db.query(`UPDATE users SET locale = 'en' WHERE id = $1`, [userId]);
      const res = await request(http)
        .post(api('/plants'))
        .set('Authorization', `Bearer ${userToken}`)
        .field('name', 'Balcony rice')
        .field('cropId', String(cropId))
        .expect(201);
      plantId = Number(res.body.plant.id);
      // P2 trả loại cây theo ngôn ngữ của request (mặc định vi).
      expect(res.body.plant.crop.name).toBe(VI.crop);
    });

    it('R1: tiêu đề lịch nhắc theo ngôn ngữ của tài khoản', async () => {
      const res = await request(http)
        .post(api(`/plants/${plantId}/reminders`))
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          type: 'TREATMENT',
          remindAt: new Date(
            Date.now() + 3 * 24 * 60 * 60 * 1000,
          ).toISOString(),
        })
        .expect(201);
      expect(res.body.title).toBe('Spraying or treatment');
    });

    it('TC-I18N-022, 024: job viết thông báo tiếng Anh; đổi ngôn ngữ sau đó thì thông báo cũ giữ nguyên', async () => {
      const [reminder] = await db.query<{ id: number }[]>(
        `INSERT INTO reminders (plant_id, reminder_type, title, next_remind_at, repeat_days, source)
         VALUES ($1, 'WATERING', 'Watering', $2, 2, 'SYSTEM') RETURNING id`,
        [plantId, new Date(Date.now() - 60_000)],
      );
      await job.run(new Date());
      const notices = await db.query<{ title: string; content: string }[]>(
        `SELECT title, content FROM notifications WHERE reminder_id = $1`,
        [Number(reminder.id)],
      );
      expect(notices).toEqual([
        {
          title: 'Time to water Balcony rice',
          content: 'Balcony rice is due for watering.',
        },
      ]);

      await db.query(`UPDATE users SET locale = 'vi' WHERE id = $1`, [userId]);
      const list = await get('/notifications', 'vi').expect(200);
      expect(list.body.items[0]).toMatchObject({
        title: 'Time to water Balcony rice',
      });
    });

    it('P3: chi tiết cây theo ngôn ngữ của request', async () => {
      const res = await get(`/plants/${plantId}`, 'en').expect(200);
      expect(res.body.crop.name).toBe(EN.crop);
    });
  });
});
