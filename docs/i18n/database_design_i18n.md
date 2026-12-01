# Database design — Song ngữ (`i18n`)

> **Trạng thái:** REVIEWED (build-first 01/12, Dương duyệt cùng P0) · Bảng và cột định nghĩa ở `docs/_shared/data_model.md` (cập nhật 01/12: `users.locale`, 11 cột `*_en`, OQ-75, OQ-76). File này **chỉ mô tả cách dùng**, không định nghĩa lại.

## 1. Bảng sử dụng

| Bảng | Thao tác | Cột dùng | Ghi chú |
|---|---|---|---|
| `users` | R, U | `locale` | U2 đổi ngôn ngữ; job nhắc việc và thông báo nhãn lạ đọc để chọn bản câu (BR-04, BR-10) |
| `crops` | R; C, U (quản trị, P5) | `name_en`, `description_en`, `care_guide_en` | Đọc theo ngôn ngữ, fallback cột gốc (BR-07) |
| `diseases` | R; C, U (quản trị, P5) | `name_en`, `pathogen_en`, `summary_en`, `symptoms_en`, `causes_en`, `prevention_en`, `treatment_en` | Như trên. Tìm theo tên trên `name` và `name_en` (BR-12) |
| `disease_images` | R; C, U (quản trị, P5) | `caption_en` | Như trên |
| `reminders` | C | `title` | Viết theo `users.locale` lúc tạo (BR-10) |
| `notifications` | C, R | `title`, `content` | Viết theo `users.locale` của người nhận lúc tạo; đọc trả nguyên (BR-10) |

## 2. Truy vấn chính

### Q1. Chọn cột theo ngôn ngữ (BR-05, BR-07)

Một helper dùng chung sinh biểu thức cột, không viết tay ở từng service (TD-40):

```ts
// common/i18n/locale.ts (đã làm ở P2, 01/12)
localizedColumn('d', 'name', locale)
// vi → "d.name"
// en → "COALESCE(d.name_en, d.name)"

pickLocalized(disease.name, disease.nameEn, locale)
// Đọc qua entity (findOne + relations): en có bản tiếng Anh thì lấy, không thì bản tiếng Việt
```

Đã áp ở P2 cho: `library.service.ts` (L1, L2, L3, B7), `diagnosis.service.ts` (D1, D2), `history.service.ts` (H1), `plant-reads.query.ts` và `plants.service.ts` (P1 → P4, P6), `dashboard.service.ts` (S1, S2), `model-label.service.ts` (M1), `admin-diseases.service.ts` (B1), `admin-crops.service.ts` (C1). Truy vấn dùng QueryBuilder chọn cột bằng `addSelect(<biểu thức>, '<alias>')`; truy vấn SQL thô (dashboard, cây trồng) chèn biểu thức vào câu SQL; đọc qua entity thì dùng `pickLocalized`. `localizedColumn` chỉ nhận tên cột cố định trong code (kiểm bằng biểu thức chính quy), không ghép chuỗi người dùng nhập. `disease-trends.query.ts` chỉ trả id nên không cần đổi. Ngôn ngữ lấy ở controller bằng `@ReqLocale()` rồi truyền xuống service (tham số cuối, mặc định `vi`). Kiểu `Locale` đặt ở `common/i18n/locale.ts` (không đặt cạnh entity `User` như dự kiến), vì phần dùng chung cũng cần.

### Q2. Tìm theo tên trên hai cột (BR-12)

```sql
-- L2, B1 (alias d); H1 (alias ds)
(d.name ILIKE :pattern ESCAPE '\' OR d.name_en ILIKE :pattern ESCAPE '\')
```

`pattern = %escapeLike(q)%`. Không thêm chỉ mục: `ILIKE '%…%'` không dùng được chỉ mục B-tree, dữ liệu chỉ vài chục bệnh.

### Q3. Thiếu bản tiếng Anh (BR-14, P5)

```sql
-- B1: mỗi dòng
(d.name_en IS NULL
 OR (d.pathogen   IS NOT NULL AND d.pathogen_en   IS NULL)
 OR (d.summary    IS NOT NULL AND d.summary_en    IS NULL)
 OR (d.symptoms   IS NOT NULL AND d.symptoms_en   IS NULL)
 OR (d.causes     IS NOT NULL AND d.causes_en     IS NULL)
 OR (d.prevention IS NOT NULL AND d.prevention_en IS NULL)
 OR (d.treatment  IS NOT NULL AND d.treatment_en  IS NULL)) AS missing_english
```

C1 tương tự với `name_en`, `description_en`, `care_guide_en`. Chú thích ảnh không tính vào cờ này ✎.

### Q4. Job nhắc việc lấy ngôn ngữ của chủ cây (BR-10)

Truy vấn lấy nhắc đến hạn trong `reminder.job.ts` (TD-28) đang join `plants` để lấy tên cây; join thêm `users` qua `plants.user_id` để lấy `u.locale`. Khoá `FOR UPDATE SKIP LOCKED` chỉ áp lên `reminders` như hiện tại (`FOR UPDATE OF r`), không khoá `users`.

### Q5. Thông báo nhãn lạ cho ADMIN (BR-10, BR-11)

- Lấy `id`, `locale` của mọi ADMIN (`UsersService` export hàm mới thay cho `findAdminIds`, TD-25 giữ chiều phụ thuộc `plants` → `accounts`).
- Kiểm tra trùng: thay `content = :content` bằng `content IN (:contentVi, :contentEn)` (hai bản câu của cùng mã lớp), vẫn trong khoá `pg_advisory_xact_lock`. Khoá lấy theo mã lớp thay vì theo nội dung, để hai bản câu dùng chung một khoá.
- Ghi mỗi ADMIN một dòng với `title`, `content` theo `locale` của người đó.

### Q6. Đổi ngôn ngữ của tài khoản (U2)

```sql
UPDATE users SET locale = $1, updated_at = now() WHERE id = $2
```

Qua repository của `accounts` như các trường hồ sơ khác.

## 3. Giao dịch

- Không có giao dịch mới. C3, C4, B3, B4 ghi các cột `*_en` trong cùng giao dịch đang có (be-coding-rules mục 6).
- Thông báo nhãn lạ: giữ một giao dịch cho cả kiểm tra trùng và ghi (Q5).

## 4. Migration và seed

### Migration `BilingualContent1796169600000` (`1796169600000-bilingual-content.ts`)

Thêm vào `src/database/migrations/index.ts`. Đã chốt ở OQ-75, OQ-76.

```sql
-- up
ALTER TABLE users ADD COLUMN locale VARCHAR(2) NOT NULL DEFAULT 'vi';
ALTER TABLE users ADD CONSTRAINT ck_users_locale CHECK (locale IN ('vi', 'en'));

ALTER TABLE crops ADD COLUMN name_en VARCHAR(100) NULL;
ALTER TABLE crops ADD COLUMN description_en TEXT NULL;
ALTER TABLE crops ADD COLUMN care_guide_en TEXT NULL;
ALTER TABLE crops ADD CONSTRAINT uq_crops_name_en UNIQUE (name_en);

ALTER TABLE diseases ADD COLUMN name_en VARCHAR(150) NULL;
ALTER TABLE diseases ADD COLUMN pathogen_en VARCHAR(150) NULL;
ALTER TABLE diseases ADD COLUMN summary_en VARCHAR(500) NULL;
ALTER TABLE diseases ADD COLUMN symptoms_en TEXT NULL;
ALTER TABLE diseases ADD COLUMN causes_en TEXT NULL;
ALTER TABLE diseases ADD COLUMN prevention_en TEXT NULL;
ALTER TABLE diseases ADD COLUMN treatment_en TEXT NULL;
ALTER TABLE diseases ADD CONSTRAINT uq_diseases_crop_name_en UNIQUE (crop_id, name_en);

ALTER TABLE disease_images ADD COLUMN caption_en VARCHAR(255) NULL;

-- down: xoá theo thứ tự ngược (constraint trước, cột sau)
```

- Tài khoản đã có nhận `locale = 'vi'` từ `DEFAULT`, không cần cập nhật dữ liệu.
- Entity: thêm thuộc tính camelCase (`nameEn`, `careGuideEn`…) với `name: 'name_en'`…; `@Check('ck_users_locale', …)`, `@Unique('uq_crops_name_en', …)`, `@Unique('uq_diseases_crop_name_en', …)` đặt tên giống migration (database-rules mục 2). Sau khi chạy migration, `npm run schema:log` phải báo "Your schema is up to date".
- Kiểu `Locale = 'vi' | 'en'` và mảng `LOCALES` đặt ở `common/i18n/locale.ts` (đổi khi code P2: phần dùng chung như exception filter cũng cần, không nên phụ thuộc entity của mô-đun `accounts`). Migration đã chạy trên CSDL dev ngày 01/12, thử cả `migration:revert` rồi chạy lại.

### Seed

- `npm run seed`: không đổi (ADMIN nhận `locale = 'vi'`).
- `npm run seed:real` (TD-41, làm ở P3 01/12): đọc thêm `data/data_eng.xlsx` (`REAL_DATA_FILE_EN`, không có file thì bỏ qua); ảnh bệnh đã có trong CSDL được ghi thêm `caption_en` khi trùng bệnh, `sort_order` và chú thích tiếng Việt của file (ảnh quản trị viên đã sửa chú thích thì không đụng); ghi các cột `*_en` theo bảng ở `specs_i18n.md` mục 4; ô trống giữ giá trị đang có trong CSDL như cột tiếng Việt (TD-37). Đối chiếu với `data_vie.xlsx` trước khi ghi; lệch thì báo theo sheet / dòng / cột và không ghi gì. Ghi chung giao dịch đang có của `seed:real`.
- `npm run seed:dev`: không đổi (dữ liệu mẫu không có bản tiếng Anh, hiện fallback tiếng Việt).

## 5. Điểm chưa chốt

- Không có. Cột mới đã chốt ở OQ-75, OQ-76. ERD trong báo cáo cập nhật sau (DC-12, hoãn).
