# Báo cáo kiểm thử tổng hợp — Leafy (7 feature + i18n)

> Ngày thực hiện: 12/12/2026 · Nhánh: `tduong-dev` · Phạm vi: Kiểm thử hồi quy toàn hệ thống (Backend Unit + Backend API E2E + AI Service Pytest + Frontend Static/Build + Frontend Playwright E2E luồng lõi trên 2 khổ `1440×900` và `390×844`) kèm ảnh bằng chứng giao diện v4 "Leafy".

## 1. Tổng hợp kết quả

| Tầng / Bộ kiểm tra | Tổng | PASS | FAIL | SKIPPED / MANUAL | Ghi chú |
|---|---:|---:|---:|---:|---|
| **Backend · Lint & TypeScript** (`oxlint`, `tsc --noEmit`, `nest build`) | 177 file | 177 | 0 | 0 | 0 lỗi, 0 cảnh báo |
| **Backend · Unit test** (`vitest run`) | 426 | **426** | 0 | 0 | 40 file `*.spec.ts` (đã thêm 17 ca mới cho OQ-91/96/98/100/103/106/114 & NFC/NUL) |
| **Backend · API E2E** (`vitest run --config vitest.config.e2e.ts`) | 259 | **259** | 0 | 0 | 10 file `*.e2e-spec.ts` trên PostgreSQL 18 + Redis 7 thật (+6 ca mới, gồm OQ-56 & OQ-113) |
| **AI Service · Pytest** (`pytest -q`) | 29 | **25** | 0 | 4 | 4 ca golden test bỏ qua có chủ đích (TD-39) |
| **Frontend · Static & Build** (`eslint`, `tsc`, `check:i18n`, `impeccable`, `next build`) | 27 route | **27** | 0 | 0 | 0 chữ Việt viết cứng, `impeccable detect` trả `[]` |
| **Frontend · Playwright E2E** (`smoke.spec.ts` + `core-flows.spec.ts`) | 40 | **40** | 0 | 0 | 20 kịch bản × 2 khổ (`desktop 1440` & `mobile 390`), 0 tràn ngang |
| **Full-stack Live Integration** (`E2E_LIVE_API=1 live-integration.spec.ts`) | 1 | **1** | 0 | 0 | Chạy thật Frontend :3000 + Backend :4000 + PostgreSQL 18 + Redis 7 (`3.3s`, 0 lỗi console/API; đã dọn tài khoản thử) |
| **Kiểm thử máy thật (Pha 4, ngoài phạm vi tự động)** | 7 | — | — | 7 | Google OAuth thật, 7 ảnh lá thật trên production, checklist iPhone PWA ([mobile_app_plan.md](mobile_app_plan.md) mục 12) |

## 2. Môi trường thực thi

- **URL & cổng local:** Frontend `http://localhost:3000`, Backend `http://localhost:4000/api/v1`
- **Nhánh:** `tduong-dev` (cơ sở `4901bb3` + đợt sửa lỗi Pha 2 Rổ A)
- **CSDL & Cache:** PostgreSQL 18 (`postgres_db`), Redis 7 (`redis_cache`) qua Docker Compose
- **Nền tảng:** Node.js 24, NestJS `12.0.1`, TypeORM `1.1.2`, Next.js `16.4.6`, React `19.3.1`, Playwright `1.65.2`, Python `3.11`
- **AI service:** `AI_MODE=mock` cho API E2E Backend; pytest riêng cho `ai_service/` (bản thật chạy trên production `https://mambatonic.site`)

## 3. Kết quả kiểm thử API E2E theo mô-đun (`backend/test/`)

| File | Feature | Số ca | Kết quả | Trọng tâm đã kiểm chứng |
|---|---|---:|---|---|
| `app.e2e-spec.ts` | Hạ tầng chung | 4 | **PASS** | `/health`, prefix `/api/v1`, cấu trúc lỗi TD-05 |
| `auth.e2e-spec.ts` | Tài khoản & phân quyền | 24 | **PASS** | Đăng ký, đăng nhập, khoá 15 phút sau 5 lần sai (BR-08), xoay vòng refresh token, đổi mật khẩu, phân quyền USER/ADMIN |
| `catalog.e2e-spec.ts` | Quản trị danh mục | 46 | **PASS** | CRUD loại cây & bệnh, ẩn/hiện cây tự khôi phục bệnh đã công khai (OQ-56 sửa 12/12), `status` mặc định `DRAFT` (OQ-91), `DRAFT → HIDDEN` (OQ-109), chặn `q=%00`, chặn xoá bệnh có chẩn đoán (409), M1/M2 giả lập |
| `library.e2e-spec.ts` | Thư viện bệnh | 23 | **PASS** | Thứ tự BR-03/BR-08 (`is_featured` không bị `trending` đảo), tìm kiếm không phân biệt hoa thường + chuẩn hoá NFC + chặn `q=%00`, bệnh liên quan BR-07 |
| `diagnosis.e2e-spec.ts` | Chẩn đoán bệnh | 35 | **PASS** | Biên ngưỡng `0.59996 → UNCERTAIN` lưu `0.6` (OQ-98), cắt tối đa `AI_TOP_K=3` (OQ-100), phân biệt `image_rejected` 422 vs `bad_request` 503 (OQ-96), ảnh 10 MB, nhãn lạ báo ADMIN (OQ-114), dọn lượt kẹt `PROCESSING` khi khởi động (OQ-113) |
| `history.e2e-spec.ts` | Lịch sử tra cứu | 32 | **PASS** | Phân quyền theo `user_id` kể cả ADMIN, lọc nhiều tiêu chí, xoá mềm lô 1–100 mục & hoàn tác (TD-27) |
| `plants.e2e-spec.ts` | Cây trồng của tôi | 30 | **PASS** | CRUD cây, đổi tình trạng `TREATING`/`RECOVERED`/`DISEASED` ghi `action_date` giờ VN (OQ-103), nhật ký chăm sóc, tách biệt sở hữu |
| `reminders.e2e-spec.ts` | Nhắc việc & thông báo | 26 | **PASS** | Gợi ý tưới/bón, lịch `RECHECK` mặc định, lịch người dùng (OQ-83), job gửi thông báo song song an toàn |
| `dashboard.e2e-spec.ts` | Dashboard quản trị | 20 | **PASS** | KPI, `to` sau 00:00 ngày mai → 400 ở cả S1/S2 (OQ-106), S2 nhận & validate `tz`, lọc `diseaseId + resultType=DISEASE` loại `UNCERTAIN` (OQ-105), phá hoà top 5 bệnh cố định theo VI (OQ-110) |
| `i18n.e2e-spec.ts` | Song ngữ VI/EN | 19 | **PASS** | Header `Accept-Language`, cột `*_en`, dịch câu lỗi TD-40 |

## 4. Kết quả kiểm thử giao diện Playwright E2E (`frontend/e2e/`) & Evidence v4

Chạy trên cả 2 dự án `desktop` (`1440×900`) và `mobile` (`390×844`), kiểm tra 0 tràn ngang trên mọi màn hình:

| Mã TC | Feature | Mô tả kịch bản kiểm chứng | Desktop 1440 | Mobile 390 | Evidence v4 (`1440` & `390`) |
|---|---|---|:---:|:---:|---|
| `TC-AUTH-024` | `auth` | Màn đăng nhập, ô email/mật khẩu, nút Google OAuth | PASS | PASS | `auth/evidence/ui-v4/login-{1440,390}.png` |
| `TC-AUTH-057` | `auth` | Đăng xuất lúc mất mạng ghi `auth:pendingLogout`, không tự đăng nhập lại khi tải lại (N1) | PASS | PASS | — |
| `TC-AUTH-073` | `auth` | Hồ sơ từ chối tệp GIF giả đuôi `.jpg` theo chữ ký tệp (OQ-99) | PASS | PASS | `auth/evidence/ui-v4/profile-{1440,390}.png` |
| `TC-AUTH-090` | `auth` | Tài khoản `USER` truy cập `/admin` hiện màn từ chối quyền | PASS | PASS | — |
| `TC-LIB-001` & `TC-I18N-001` | `disease_library` · `i18n` | Trang chủ nổi bật/phổ biến & chuyển ngôn ngữ `VI ↔ EN` | PASS | PASS | `disease_library/evidence/ui-v4/home-{1440,390}.png`, `home-en-{1440,390}.png` |
| `TC-LIB-012` | `disease_library` | Danh sách thư viện & trạng thái tìm kiếm rỗng với hình minh hoạ | PASS | PASS | `disease_library/evidence/ui-v4/library-{1440,390}.png`, `library-empty-{1440,390}.png` |
| `TC-LIB-050` | `disease_library` | Chi tiết bệnh hiện chú thích ảnh, không hiện nguồn ảnh (OQ-95, OQ-121; chạy lại 16/12) và `alt` theo tên bệnh | PASS | PASS | `disease_library/evidence/ui-v4/disease-detail-{1440,390}.png` |
| `TC-DIAG-046` | `diagnosis` | Dropzone hình minh hoạ, chặn GIF giả đuôi `.jpg` (OQ-99), nhận PNG có `mimeType` rỗng | PASS | PASS | `diagnosis/evidence/ui-v4/diagnose-step1-{1440,390}.png`, `diagnose-editor-{1440,390}.png` |
| `TC-DIAG-001/002/003` | `diagnosis` | Đủ 3 màn kết quả: `DISEASE`, `HEALTHY` ("Cây khoẻ mạnh"), `UNCERTAIN` | PASS | PASS | `diagnosis/evidence/ui-v4/result-{disease,healthy,uncertain}-{1440,390}.png` |
| `TC-DIAG-070` | `diagnosis` | Chẩn đoán cây có loại cây đang tạm ẩn hiện câu báo rõ ràng (OQ-112) | PASS | PASS | — |
| `TC-HIST-001` | `history` | Trạng thái rỗng lịch sử với hình minh hoạ chuẩn | PASS | PASS | `history/evidence/ui-v4/history-empty-{1440,390}.png` |
| `TC-HIST-010` | `history` | Danh sách gom nhóm, nút "Xem thêm", xoá gặp `404` tự bỏ chọn & tải lại (OQ-111) | PASS | PASS | `history/evidence/ui-v4/history-list-{1440,390}.png` |
| `TC-PLANT-001` | `my_plants` | Trạng thái rỗng Cây trồng của tôi với hình minh hoạ chuẩn | PASS | PASS | `my_plants/evidence/ui-v4/plants-empty-{1440,390}.png` |
| `TC-PLANT-020` | `my_plants` | Tạo cây mới mở sheet "Gợi ý lịch nhắc" (tưới nước & bón phân) | PASS | PASS | `my_plants/evidence/ui-v4/reminder-suggestions-{1440,390}.png` |
| `TC-PLANT-030` | `my_plants` | Chi tiết cây, bệnh đang mắc, và ẩn nút "Chẩn đoán lại" khi loại cây ẩn (OQ-112) | PASS | PASS | `my_plants/evidence/ui-v4/plant-detail-{1440,390}.png` |
| `TC-CAT-010` | `catalog` | Bệnh `DRAFT` có nút "Ẩn" (OQ-109); form thêm bệnh mở modal "Xem trước" | PASS | PASS | `catalog/evidence/ui-v4/admin-diseases-{1440,390}.png`, `disease-preview-{1440,390}.png` |
| `TC-CAT-090` | `catalog` | Màn Nhãn mô hình ẩn nút "Thêm bệnh với mã này" với mã khoẻ mạnh `Ngo___Healthy` (OQ-115) | PASS | PASS | `catalog/evidence/ui-v4/admin-labels-{1440,390}.png` |
| `TC-DASH-001` | `dashboard` | Thẻ KPI "Độ tin cậy trung bình" nổi bật, bỏ `Kỳ trước: 0`, link top bệnh có `result=DISEASE` (OQ-105), S2 gửi `tz` (OQ-106) | PASS | PASS | `dashboard/evidence/ui-v4/admin-dashboard-{1440,390}.png`, `admin-diagnoses-{1440,390}.png` |

## 5. Hạng mục kiểm thử tay (Pha 4, trước đóng băng `main` 21/12)

1. Đăng nhập Google thật trên Safari/Chrome và bấm Back tại trang chọn tài khoản Google (xác nhận fix `N2`).
2. Chẩn đoán ảnh lá thật cho đủ 7 loại cây với AI service thật trên `https://mambatonic.site`, ghi thời gian phản hồi thực tế.
3. Chạy bảng kiểm iPhone PWA mục 12 của [mobile_app_plan.md](mobile_app_plan.md) và xoá dữ liệu thử trên production trước ngày bảo vệ (Q10).
4. Các hạng mục đã thống nhất chuyển sang **Hướng phát triển** (không thuộc phạm vi sửa hiện tại): giới hạn tần suất request (`OQ-107`), bổ sung endpoint `/labels/by-crop` / lớp lọc thân cây / giới hạn điểm ảnh ở `ai_service/` (`Q2`, `Q5`, `N6`), và form quản trị nhập nội dung tiếng Anh (`i18n` P5).

## 6. Bổ sung 12/12 chiều: CR "Gợi ý lịch nhắc" của cây bệnh (OQ-120)

Chạy trên máy cá nhân của Dương (macOS), nhánh `tduong-dev`, PostgreSQL 18 + Redis 7 qua Docker Compose, `AI_MODE=mock`. CSDL local đã chạy migration mới nhất và `npm run seed:real -- --publish` với file Excel mới (7 cây có chu kỳ tưới, bón mới; `recheck_days` khớp file).

| Bộ kiểm tra | Lệnh | Kết quả |
|---|---|---|
| Backend lint, build | `npm run lint`, `npm run build` | 0 lỗi, 0 cảnh báo |
| Backend unit | `npm test` | **426/426** (sửa 3 ca để kiểm `recheck`) |
| Backend API E2E | `npm run test:e2e` | **259/259** (sửa 9 ca trong `plants`, `reminders` để kiểm `recheck`) |
| Migration dữ liệu | `migration:run` → `migration:revert` → `migration:run`; `schema:log` | Giá trị đúng ở cả hai chiều; "Your schema is up to date" |
| Frontend | `npm run lint`, `npm run typecheck`, `npm run check:i18n`, `next build` | 0 lỗi; 0 chữ Việt viết cứng; 27 route |
| Playwright | `npx playwright test` | **44 đạt**, 2 bỏ qua (`live-integration.spec.ts`, chỉ chạy khi `E2E_LIVE_API=1`); thêm TC-PLANT-118, 119 × 2 khổ |

Ảnh: `docs/my_plants/evidence/ui-v4/reminder-suggestions-disease-1440.png`, `-390.png` (TC-PLANT-118), `recheck-info-attach-1440.png`, `-390.png` (TC-PLANT-119); `reminder-suggestions-*.png` (TC-PLANT-020, cây khoẻ) chụp lại, không đổi bố cục.

