# Kết quả W2: review code 7 feature (bước 9, 05/12/2026)

> **Trạng thái:** Chờ Dương duyệt danh sách sửa (mục 2 → 5). Chưa sửa code.
> **Cách làm:** review **toàn bộ code của từng feature** (không chỉ diff), theo checklist của `/review-code` (`.claude/skills/review-code/SKILL.md`) và `docs/web_test_plan.md` mục 6.4. Mỗi feature một lượt review độc lập, chỉ đọc. Không chạy build backend, e2e hay AI thật.
> **Báo cáo đầy đủ từng feature** (file:dòng, kịch bản lỗi, cách sửa, đề xuất sửa rules, ghi chú W3): `auth.md` (gồm hạ tầng chung `common/`, `lib/api`, bảo mật, phụ thuộc), `catalog.md`, `disease_library.md`, `diagnosis.md` (gồm `ai_service`), `history.md`, `my_plants.md` (gồm nhắc việc, thông báo), `dashboard.md`.

## 1. Tổng

| Feature | Chặn | Quan trọng | Nhỏ | Nghi vấn W1 không phải lỗi | Đã chạy khi review |
|---|---|---|---|---|---|
| `auth` + hạ tầng chung | 0 | 3 | 19 | 3 | unit 130/130; `tsc` 2 bên 0 lỗi; `npm audit` |
| `catalog` | 0 | 4 | 15 | 3 | unit 68/68; `tsc` frontend 0 lỗi |
| `disease_library` | 0 | 1 | 11 | 2 | unit 22/22; `tsc` 2 bên 0 lỗi |
| `diagnosis` + `ai_service` | 0 | 6 | 16 | 2 | unit 97/97; pytest 25 đạt, 4 bỏ qua; `tsc` 2 bên 0 lỗi |
| `history` | 0 | 0 | 10 | 2 | unit 24/24; `tsc` 2 bên 0 lỗi |
| `my_plants` | 0 | 3 | 15 | 4 | unit 73/73; `tsc` 2 bên 0 lỗi; `check:i18n` 0 |
| `dashboard` | 0 | 2 | 6 | 2 | unit 28/28; `tsc` frontend 0 lỗi; `check:i18n` 0 |
| **Tổng** | **0** | **19** (17 việc sau khi gộp OQ-99 ở 3 feature) | **92** | **18** | |

Điểm đã đạt (không cần sửa): mọi route có `:id` chặn dữ liệu của người khác, kể cả ADMIN (trả 404); route quản trị chặn USER; DTO có validation; thao tác nhiều bảng trong giao dịch; job nhắc chạy ở 2 tiến trình không gửi trùng; cookie refresh httpOnly, SameSite=Lax, Secure khi production; CORS đúng be-coding-rules mục 10; không có chữ viết cứng.

## 2. Quan trọng

### 2.1 Code theo OQ đã chốt 05/12 (11 việc)

| # | OQ | Sửa ở | Việc | Test đổi hoặc thêm |
|---|---|---|---|---|
| Q1 | OQ-91 | `catalog/admin/dto/admin-catalog.dto.ts:229-232` | `status` khi tạo bệnh tuỳ chọn, mặc định `DRAFT` | `admin-catalog.dto.spec.ts:91-100` |
| Q2 | OQ-92 | `label-assignment.ts:55-124`, `class-code-field.tsx:49-63`, `ai_service/app/main.py` | `ai_service` thêm `GET /labels/by-crop`; backend nhớ bản chụp, chặn mã không thuộc mô hình của loại cây; form chỉ liệt kê mã của đúng loại cây. **Chờ OQ-108** (mã lỗi, câu lỗi) | unit `label-assignment`, `model-labels.service`; e2e catalog (thêm `labelsByCrop` cho AI giả) |
| Q3 | OQ-95 | `disease-detail-view.tsx:209-222` | Dòng chú thích `type-footnote` dưới ảnh chính (dữ liệu L3 đã có `caption` kèm ghi công); `alt` về tên bệnh. Backend không đổi | Playwright TC-LIB-050, 053 |
| Q4 | OQ-96 | `http-ai-client.ts:72-78`, `diagnosis-errors.ts:86-98` | Chỉ 422 có `detail.code = "NOT_A_LEAF"` thành `AI_IMAGE_REJECTED`; lỗi 4xx khác của AI thành 503 (BR-10) | e2e `diagnosis.e2e-spec.ts:496`; unit AI client |
| Q5 | OQ-97 | `ai_service/app/gate.py:31-56` | Thêm mô tả "thân cây" vào lớp lọc; nhóm AI đo lại bằng `eval_gate.py`; vẫn lọt thì ghi giới hạn vào README, specs | pytest gate |
| Q6 | OQ-98 | `diagnosis.service.ts:167-171` | So ngưỡng trên giá trị gốc, làm tròn khi lưu | e2e `:469` (0.59996 → `UNCERTAIN`, lưu 0.6); unit `diagnosis-result.spec.ts` |
| Q7 | OQ-99 | `frontend/lib/device/image.ts:21-26, :77` + 4 nơi gọi | Hàm dùng chung `checkImageFile` (async, đọc chữ ký JPG/PNG) thay `validateImageFile`; nơi gọi: `diagnose-flow.tsx:198`, `ds/image-picker.tsx:59`, `catalog/image-gallery.tsx:55`, `profile/profile-view.tsx:81` | Playwright TC-DIAG-046 và ca ảnh giả đuôi ở `auth`, `catalog`, `my_plants` |
| Q8 | OQ-100 | `env.validation.ts:148-150`, `diagnosis.service.ts:145-166` | `AI_TOP_K` thêm `@Max(3)`; sắp xếp và giữ `AI_TOP_K` dự đoán cao nhất | `env.validation.spec.ts:31-33` (đang dùng 5); e2e TC-DIAG-022 |
| Q9 | OQ-103 | mới `backend/src/common/time/app-date.ts`; `plant.dto.ts:58-73`; `plants.service.ts:293-297, :336-337` | `todayInAppTz()` (giờ Việt Nam); `NotFutureDate` so với hôm nay giờ Việt Nam; P6, P7 luôn gửi `action_date` thay vì dựa `DEFAULT CURRENT_DATE`. **Đề xuất không cần migration** (mục 4) | `plant.dto.spec.ts` giả giờ 16:59Z và 17:30Z; TC-PLANT-059 |
| Q10 | OQ-105 | `dashboard-view.tsx:601` | Link bảng xếp hạng thêm `result=DISEASE` (API S2 đã hỗ trợ) | TC-DASH-053 |
| Q11 | OQ-106 | `dashboard-range.ts:62`, `dashboard.dto.ts:77-111`, `lib/api/dashboard.ts:26-43` | Chặn `to` sau 00:00 ngày mai theo `tz`. S2 chưa nhận `tz`: đưa `tz` vào DTO dùng chung, frontend gửi kèm, để không chặn nhầm ADMIN ở múi giờ phía tây | unit `dashboard-range.spec.ts`; e2e TC-DASH-028 |

Cùng lượt với từng việc: sửa tài liệu của OQ đó (specs, api, screens) theo luật 5 của CLAUDE.md. Chi tiết thay đổi tài liệu ở mục C hoặc E của từng báo cáo.

### 2.2 Lỗi mới (6)

| # | Feature | Chỗ | Lỗi | Cách sửa đề xuất |
|---|---|---|---|---|
| N1 | `auth` | `frontend/lib/auth/auth-provider.tsx:118-126` | Đăng xuất lúc mất mạng chỉ xoá trạng thái ở trình duyệt; cookie refresh và phiên còn 7 ngày, tải lại khi có mạng là tự đăng nhập lại (trái BR-12) | Lưu cờ `auth:pendingLogout` ở `localStorage`; lần khởi động sau thấy cờ thì gọi logout trước, không refresh |
| N2 | `auth` | `components/auth/google-button.tsx:43-49`, `app/error.tsx:12` | Back ở trang chọn tài khoản Google ra trang lỗi (mở từ 02/12, BR-09). Nguyên nhân **chưa chứng minh được** bằng đọc code; khả năng cao: `/login` khôi phục từ bfcache, request bị cắt khi rời trang đẩy lỗi lên `error.tsx` | `error.tsx` ghi log lỗi; `LoginView`, `RegisterView`, `error.tsx` tải lại trang khi `pageshow` có `persisted`. W3 xác nhận bằng DevTools (mục Back/forward cache) |
| N3 | `auth` | `configure-app.ts`, `common/common.module.ts` | Không có giới hạn tần suất request: ai cũng khoá được email bất kỳ 15 phút, dò mật khẩu rải nhiều tài khoản, tốn CPU bcrypt | **Chờ OQ-107** |
| N4 | `catalog` | `components/catalog/disease-form.tsx:344-369`, `:296-317` | `GET /admin/crops` lỗi thì chip loại cây là khung chờ mãi, không báo lỗi, không "Thử lại" (fe-coding-rules mục 7) | Nhánh lỗi: câu lỗi dưới trường + nút "Thử lại" như ô mã lớp |
| N5 | `disease_library` | `catalog/library/library.service.ts:110-113`; `database_design_disease_library.md:70` | Trong nhóm bệnh nổi bật, bệnh "Đang phổ biến" bị xếp trước; BR-08 yêu cầu trong cùng nhóm sắp theo `published_at`. Lộ ra khi có từ 2 bệnh nổi bật | Thứ tự: nổi bật → (chỉ nhóm không nổi bật) đang phổ biến → `published_at`; thêm e2e |
| N6 | `diagnosis` | `ai_service/app/preprocess.py:16-22` | Bom giải nén: PNG 12000 × 12000 chỉ 137 KB qua được kiểm 10 MB, giải mã tốn khoảng 576 MB; vài request song song làm AI service hết bộ nhớ, mọi lượt chẩn đoán 503. Đã thử bằng Pillow cục bộ, không gọi AI service | Kiểm số điểm ảnh ngay sau `Image.open` theo cấu hình mới `MAX_IMAGE_PIXELS`, quá thì 422 ảnh hỏng. **Dương + nhóm AI duyệt** (đụng `ai_service`) |

## 3. Cần Dương quyết (OQ-107 → OQ-115, ghi ở `docs/_shared/open_questions.md`)

| OQ | Vấn đề | Đề xuất |
|---|---|---|
| OQ-107 | Giới hạn tần suất request (N3) | (a) thêm `@nestjs/throttler` 6.8.0 (gói chính thức, hợp Nest 12): đăng nhập 10/phút/IP, đăng ký 5/phút/IP, refresh 30/phút/IP, tải ảnh và sửa hồ sơ 10/phút/người dùng; tắt khi `NODE_ENV=test`; `trust proxy` khi deploy. Hoặc (b) tự viết guard dùng Redis có sẵn (không thêm gói). Mã `TOO_MANY_REQUESTS`, câu ✎ "Bạn thao tác quá nhiều lần. Vui lòng thử lại sau ít phút." / "Too many attempts. Please try again in a few minutes." Đề xuất (a) |
| OQ-108 | Cách làm OQ-92 | `ai_service` thêm `GET /labels/by-crop` (giữ `/labels` phẳng, TD-19); lỗi mới `400 LABEL_NOT_IN_MODEL` dưới trường mã lớp, câu ✎ "Mã lớp này không có trong mô hình của loại cây {tên loại cây}." / "This class code is not in the {crop} model." |
| OQ-109 | Bệnh nháp đã có dữ liệu chẩn đoán: không xoá được (409, câu gợi ý "ẩn bệnh") mà cũng không ẩn được (B5 chỉ cho `PUBLISHED` ↔ `HIDDEN`) | Cho `DRAFT` → `HIDDEN`; form bệnh nháp có nút "Ẩn" |
| OQ-110 | Dashboard: hoà ở hạng 5 của "Bệnh phát hiện nhiều nhất" thì tập 5 bệnh khác nhau giữa tiếng Việt và tiếng Anh | Phá hoà theo tên tiếng Việt rồi `id`, không theo ngôn ngữ đang xem |
| OQ-111 | Lịch sử: xoá gặp 404 (đã xoá ở tab khác) thì danh sách giữ nguyên, chọn nhiều thì bấm lại vẫn 404 | Tải lại danh sách và bỏ chọn; sửa screens và TC-HIST-062 |
| OQ-112 | Cây có loại cây đang ẩn: "Chẩn đoán lại" dẫn tới ngõ cụt "Vui lòng chọn loại cây" | Ẩn nút "Chẩn đoán lại" khi loại cây của cây đang ẩn; mở thẳng `/diagnose?plantId=` thì báo ✎ "Loại cây này đang tạm ẩn, chưa chẩn đoán được." |
| OQ-113 | Lượt chẩn đoán kẹt `PROCESSING` khi backend tắt giữa chừng (không ảnh hưởng màn, chỉ sai số liệu) | Lúc backend khởi động, đặt `FAILED` cho lượt `PROCESSING` quá `AI_TIMEOUT_MS` + 1 phút |
| OQ-114 | Thông báo mã lớp lạ (BR-11, OQ-26): một ADMIN đã nhận thì ADMIN thêm sau không bao giờ nhận | Chống trùng theo từng người nhận |
| OQ-115 | S6 hiện "Thêm bệnh với mã này" cả với mã khoẻ mạnh (bấm vào tạo nhãn bệnh cho lớp khoẻ mạnh, trái BR-16) | Ẩn nút này với mã khoẻ mạnh (mã khoẻ mạnh gán ở form loại cây) |

Việc khác cần Dương cho phép (không phải OQ):

- **Phụ thuộc:**
  - Frontend: `npm audit fix` **không `--force`**. Sửa 1 critical (`cross-spawn`, chỉ trên Windows) và 4 moderate, đều trong CLI `shadcn`; không đổi major.
  - Backend: 7 moderate đều qua `exceljs` (chỉ dùng cho seed), nên chấp nhận và ghi nợ kỹ thuật. Không chạy `--force` vì lệnh đó hạ `exceljs` về 3.4.
  - Gỡ `@nestjs/passport`, `passport`, `passport-jwt`: không file nào import (guard JWT tự viết).
- **OQ-103 không cần migration:** code luôn gửi `action_date`, nên `DEFAULT CURRENT_DATE` không còn được dùng. Nếu muốn đổi cả giá trị mặc định trong CSDL, báo cáo `my_plants.md` mục C có sẵn `up` và `down`.
- **File được bảo vệ:** OQ-95 dùng `type-footnote` cho chú thích ảnh. Cần thêm vào danh sách chỗ dùng ở `ui-design-rules.md` và DS 3.3 (đề xuất T5, `web_test_plan.md` mục 9).

## 4. Nhỏ (92)

Đề xuất sửa hết, trừ các mục đã chuyển thành OQ ở mục 3. Danh sách đủ ở mục A và B của từng báo cáo. Mấy nhóm lặp lại ở nhiều feature, nên sửa một lần ở chỗ dùng chung:

- **Ô tìm kiếm:** `q` chứa ký tự NUL thì 500 (thư viện bệnh, lịch sử, danh mục); không chuẩn hoá Unicode NFC. Sửa bằng một bộ chuẩn hoá dùng chung cho DTO tìm kiếm: cắt khoảng trắng, NFC, từ chối NUL bằng 400, giới hạn độ dài.
- **Mốc "bây giờ" chốt lúc mở trang:** nhóm "Hôm nay" ở lịch sử; khoảng thời gian ở dashboard; "hôm nay" của form ghi chú cây.
- **Cắt chuỗi theo UTF-16 làm tách đôi emoji:** `reminder-rules.ts:115-117`, `auth.service.ts:142-145`.
- **Gặp 404 khi xoá thì không tải lại:** lịch sử (OQ-111), chi tiết cây.
- **Test thiếu hoặc yếu:** e2e dashboard so với trạng thái toàn hệ thống (nguyên nhân test fail khi chạy song song); e2e A1 của cây dùng `recheck_days` = 7 trùng mặc định; e2e 404 không kiểm `code`; thiếu ca ADMIN với dữ liệu của chính mình ở lịch sử.
- **Chú thích và tài liệu cũ:** các chú thích còn ghi "chờ duyệt" của OQ-29, OQ-30; vị trí nút "Chọn" ở lịch sử; `data_model.md:52` sai thứ tự `name_en`; TC-I18N-013 ghi sai thứ tự loại cây (đúng: Rice, Maize, Tomato, Bell pepper, Potato, Apple, Grape).

Hai lỗi web có từ trước, vẫn còn trên `tduong-dev` (`web_test_plan.md` mục 6.1). Sửa y như bản trên nhánh `mobile-pwa`:

- `home-view.tsx:142` thiếu `max-md:w-full`;
- `plant-detail-view.tsx:279` thiếu `max-sm:flex-wrap`.

## 5. Đề xuất sửa rules (feedback loop)

37 đề xuất dạng diff, đọc ở mục D hoặc F của từng báo cáo. Đích là `be-coding-rules`, `fe-coding-rules`, `testing-rules`, `ui-design-rules` và một file mới `.claude/rules/ai/ai-service-rules.md`. Nhiều đề xuất trùng nhau:

- chuẩn hoá ô tìm kiếm;
- kiểm ảnh theo chữ ký tệp;
- "hôm nay" theo giờ Việt Nam;
- mốc "bây giờ" không chốt lúc mở trang;
- đổi lỗi AI theo mã trong body;
- `@Max` cho biến môi trường;
- test dữ liệu khác giá trị mặc định;
- e2e không so với trạng thái toàn hệ thống.

Đề xuất làm sau khi sửa xong: gộp còn khoảng 10 câu, trình Dương duyệt một lượt, rồi mới ghi vào rules (luật 9 của CLAUDE.md).

## 6. Thứ tự sửa đề xuất (sau khi Dương duyệt)

1. **Phần dùng chung:**
   - `common/time/app-date.ts` (OQ-103, OQ-106);
   - `checkImageFile` (OQ-99);
   - bộ chuẩn hoá ô tìm kiếm;
   - giới hạn tần suất (theo OQ-107).
2. **Theo feature, cùng thứ tự W3:** `auth` → `catalog` → `disease_library` → `diagnosis` → `history` → `my_plants` → `dashboard`. Mỗi feature gồm:
   - việc ở mục 2;
   - các mục Nhỏ;
   - sửa tài liệu;
   - test đổi hoặc thêm;
   - kiểm tra: `tsc --noEmit`, lint, unit, e2e của feature, frontend `lint`, `typecheck`, `build`, `check:i18n`.
3. `ai_service` (N6, Q2, Q5): sửa sau khi nhóm AI đồng ý; chạy pytest.
4. Gộp đề xuất rules, trình Dương (mục 5).
5. Sang P5 (`i18n` P5), rồi W3.
