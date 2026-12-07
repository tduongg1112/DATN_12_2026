# Kế hoạch nghiệm thu phần web (W0 → W5)

> **Trạng thái:** Đang làm (từ 04/12/2026). W0 xong 04/12; W1 có bản DRAFT 7 feature (571 ca); 05/12 Dương chốt OQ-90 → OQ-106 theo đề xuất, test case đã sửa theo, còn `/cross-check <f> docs` → `REVIEWED`. W2: review xong 05/12, chờ Dương duyệt danh sách sửa.
> **Thứ tự lớn Dương chốt 04/12:** xong phần web (7 feature + `i18n`) → làm nốt bản mobile (`docs/mobile_app_plan.md`, hiện chỉ có trên nhánh `mobile-pwa`) → deploy (TD-07) → viết quyển. Test report, evidence và ma trận truy vết của đợt này dùng lại cho chương kiểm thử của quyển.
> File này là **bộ nhớ của đợt**: đầu mỗi phiên làm đợt này, đọc mục 3 (tiến độ), mục 5 (quy ước) và mục 6 (điểm cần chú ý) trước khi làm.

## 1. Mục tiêu

Đưa 7 feature (`auth`, `catalog`, `disease_library`, `diagnosis`, `history`, `my_plants`, `dashboard`) và `i18n` từ `code: DONE (build-first)` sang `test: CONFIRMED`, đi đủ bước 9 → 11 của quy trình (`docs/README.md`):

- Có `test_case_<f>.md`, `test_plan_<f>.md` (phần test của bước 6, build-first đã bỏ qua), được `/cross-check <f> docs` và Dương duyệt.
- Review code tìm lỗi và trường hợp biên (bước 9), sửa lỗi Dương duyệt.
- Chạy test, có `test_report_<f>.md` và evidence (bước 10).
- Xác nhận độc lập (bước 11).
- Thực hiện lời hứa của chế độ build-first (`docs/README.md` mục 4): đọc lại specs đối chiếu với code; chỗ lệch ghi OQ, hỏi Dương, không tự chọn.

## 2. Quyết định (Dương chốt 04/12)

| # | Câu hỏi | Quyết định |
|---|---|---|
| Q1 | Code mobile chưa commit (35 file, sửa component dùng chung) để đâu khi test web | Commit sang nhánh riêng **`mobile-pwa`** (commit `3c719d0`; 07/12 rebase lên `tduong-dev` thành `76ab525` và đẩy lên GitHub để deploy). Test web trên `tduong-dev` sạch. Web xong thì rebase `mobile-pwa` lên `tduong-dev` |
| Q2 | Công cụ test UI end-to-end (TD-10) | **Playwright Test** (`@playwright/test` 1.65.2, devDependency của `frontend/`). Cấu hình `frontend/playwright.config.ts`, test ở `frontend/e2e/` |
| Q3 | `i18n` P5 (form quản trị nhập bản tiếng Anh, OQ-79) | **Làm.** Đặt sau W1, trước W3 của `catalog` (mục 3) |

## 3. Giai đoạn và tiến độ

| Giai đoạn | Việc | Trạng thái |
|---|---|---|
| **W0** · Chuẩn bị | Tách nhánh mobile; cài Playwright; chạy mốc toàn bộ test tự động (mục 4) | **Xong 04/12** |
| **W1** · Test case + test plan | `test_case_<f>.md`, `test_plan_<f>.md` cho 7 feature theo mục 5. Dương duyệt 3 đợt: (1) `auth`, `catalog`, `disease_library` · (2) `diagnosis`, `history` · (3) `my_plants`, `dashboard`. Mỗi đợt: `/cross-check <f> docs` → Dương duyệt → `REVIEWED` | **DRAFT xong 04/12:** 571 ca (306 Cao), ≈ 250 cần Playwright mới, 7 chạy tay. 41 chỗ lệch: 17 thành OQ-90 → OQ-106, còn lại ở `docs/web_test_findings.md`. **05/12:** Dương chốt cả 17 OQ theo đề xuất (cùng OQ-29, OQ-30); `LỆCH-n` trong cột "Truy vết" đã đổi sang mã OQ, ca sửa theo quyết định; specs, screens của các OQ giữ code đã sửa. Còn: `/cross-check <f> docs` → `REVIEWED` |
| **W2** · Review code (bước 9) | `/review-code <f>` theo danh sách kiểm ở mục 6.4; lỗi chia Chặn / Quan trọng / Nhỏ; Dương duyệt rồi sửa. Gồm cả việc code theo OQ đã chốt (OQ-91, 92, 95 → 100, 103, 105, 106) | **Review xong 05/12** (`docs/web_code_review/`): 0 Chặn, 19 Quan trọng (17 việc), 92 Nhỏ; OQ-107 → OQ-115 mới. Chờ Dương duyệt danh sách sửa rồi sửa theo thứ tự ở `web_code_review/README.md` mục 6 |
| **P5** · `i18n` P5 | Form cây và form bệnh có phần "Tiếng Anh"; danh sách bệnh đánh dấu bệnh chưa có bản tiếng Anh (`i18n_plan.md` P5). Đi theo `/feature-dev`: lên kế hoạch → Dương OK → code. Test case đã có sẵn: `TC-I18N-026` → `029` | Chưa |
| **W3** · Chạy test (bước 10) | `/run-tests <f>` theo thứ tự dữ liệu: `auth` → `catalog` → `disease_library` → `diagnosis` → `history` → `my_plants` → `dashboard` | Chưa |
| **W4** · `i18n` P6 + kiểm chéo | `test_plan_i18n.md` (TC-I18N-001 → 037); Chrome + Safari desktop; một lượt hồi quy cuối | Chưa |
| **W5** · Xác nhận độc lập (bước 11) | `/cross-check <f> impl` cho 8 feature → `CONFIRMED`; commit theo feature khi Dương yêu cầu; PR vào `main` | Chưa |

## 4. Kết quả W0 (04/12)

Nhánh `tduong-dev`, HEAD `b5b4156`, cây làm việc sạch (trừ `HANDOFF_CHUYEN_MAY_CLAUDE_CODE.md`, không commit). Dịch vụ: frontend `next dev` :3000, backend `nest start --watch` :4000, `ai_service` :8000, Docker `postgres_db` và `redis_cache` (healthy).

| Bộ | Lệnh | Kết quả |
|---|---|---|
| Backend lint, typecheck | `npm run lint`, `npx tsc --noEmit` | 0 lỗi |
| Backend unit | `npm test` | 38 file, **392/392** |
| Backend API e2e | `npm run test:e2e` | 10 file, **246/246** (lần này chạy song song không lỗi) |
| AI service | `.venv/bin/python -m pytest -q` | **25 đạt, 4 bỏ qua** (golden test chờ nhóm AI, TD-39) |
| Frontend | `npm run lint`, `typecheck`, `check:i18n`, `build` | 0 lỗi; 0 chữ Việt viết cứng; build ra route tĩnh |
| Playwright (thử công cụ) | `npx playwright test` | **4/4** (`e2e/smoke.spec.ts` × `desktop`, `mobile`) |

Ghi nhận thêm cho W2: `npm audit --omit=dev` của frontend báo 1 critical (`cross-spawn`, lỗi chỉ trên Windows, đi qua CLI `shadcn` nằm trong `dependencies`) và 4 moderate (`minimatch`, `ts-morph`); backend cũng có cảnh báo. Backend **không có giới hạn tần suất** (không có throttler); chống dò mật khẩu chỉ nhờ khoá tài khoản sau 5 lần sai.

## 5. Quy ước viết test (W1 → W3)

### 5.1 File và mã

- `docs/<f>/test_case_<f>.md`, `docs/<f>/test_plan_<f>.md` theo `docs/_templates/`; định dạng mẫu đã duyệt: `docs/i18n/test_case_i18n.md`, `test_plan_i18n.md`.
- Mã `TC-<MÃ>-<NNN>`: `AUTH`, `CAT`, `LIB`, `DIAG`, `HIST`, `PLANT` (gồm nhắc việc và thông báo, NOTI-xx), `DASH`, `I18N`. Đánh số liền, không dùng lại số đã xoá.
- Trạng thái đầu file: `DRAFT` → `/cross-check <f> docs` → Dương duyệt → `REVIEWED`.

### 5.2 Bảng test case

Cột theo mẫu, **thêm cột cuối "Kiểm bằng"** để W3 biết chạy ca đó bằng gì:

| Giá trị "Kiểm bằng" | Nghĩa |
|---|---|
| `e2e: <file> › "<tên test>"` hoặc `unit: <file> › "<tên test>"` | Đã có test tự động phủ đúng ca (tên test chép nguyên văn) |
| `Mới: e2e` / `Mới: unit` | W3 viết thêm test backend |
| `Mới: Playwright` | W3 viết test UI ở `frontend/e2e/<f>/` |
| `Tay` | Không tự động được (Google OAuth thật, AI thật, máy thật…), ghi lý do ở cột "Tiền điều kiện" |

- Loại: `API`, `UI`, `Unit`, `UI + API`. Ưu tiên: `Cao` (luồng chính, phân quyền, mất dữ liệu, bảo mật), `Trung bình` (luồng thay thế, ngoại lệ), `Thấp` (hiển thị phụ).
- Kết quả mong đợi kiểm chứng được: status code, `code` lỗi, câu `message` **chép đúng specs** (bản tiếng Việt), `errors[].field`, trường dữ liệu, bản ghi CSDL, câu hiển thị trên màn. Bản tiếng Anh do `test_case_i18n.md` phủ, không lặp lại.
- Phủ: luồng chính; mỗi luồng thay thế và mỗi ngoại lệ ≥ 1 ca; biên (ghép nhiều giá trị vào 1 ca được, như `TC-I18N-011`); negative; phân quyền (chưa đăng nhập, USER gọi route ADMIN, ADMIN dùng chức năng USER, dữ liệu của người khác kể cả khi là ADMIN).
- Không viết ca cho nghiệp vụ không có trong specs. Code khác specs thì ca vẫn theo specs, ghi mã OQ của chỗ lệch ở cột "Truy vết".
- **Chỗ lệch tìm thấy khi viết ca:** ghi ở bảng "Chỗ lệch" cuối `test_case_<f>.md` (mã `LỆCH-n` riêng từng file) kèm cột "Xử lý"; cột "Truy vết" của ca ghi mã OQ (đã đổi 05/12). Chỗ lệch mới ở W2/W3: thêm dòng `LỆCH-n` tiếp số, hỏi Dương, ghi OQ. **Không chuyển `REVIEWED` khi bảng còn dòng chưa có cách xử lý.**

### 5.3 Test UI bằng Playwright

- Tên test bắt đầu bằng mã: `test("TC-AUTH-003 · Đăng nhập sai mật khẩu", …)`; file `frontend/e2e/<f>/<nhóm>.spec.ts`.
- Hai project: `desktop` 1440 × 900 và `mobile` 390 × 844 (testing-rules mục 3). Evidence chụp bằng `page.screenshot` vào `docs/<f>/evidence/<TC_ID>_<ten_ngan>.png` (thêm hậu tố `_390` cho khổ mobile).
- Chạy: `cd frontend && npx playwright test [e2e/<f>] [--project=desktop]`; báo cáo HTML ở `frontend/playwright-report/` (không vào git).

## 6. Điểm cần chú ý

### 6.1 Git và nhánh

- Làm và test trên **`tduong-dev`**. **07/12:** `main` (đã có bản mobile PWA, PR #5, và CI/CD, PR #6) được merge vào `tduong-dev` (Dương chốt), nên test web chạy trên đúng bản đang chạy production; nhánh `mobile-pwa` không dùng nữa. Đã kiểm sau merge: lint, typecheck, build, `check:i18n`, `e2e/smoke.spec.ts` (4/4, cả khổ `desktop` lẫn `mobile`).
- **Mọi commit vào `main` tự deploy lên production** (`deploy/README.md`). Chỉ mở PR vào `main` khi Dương bảo; push `tduong-dev` thì không deploy.
- Component dùng chung (`ui/button`, `ui/input`, `ui/card`, `ui/dialog`, `ui/textarea`, `ds/toast`, `ds/filter-chip`, `ds/segmented`, `ds/mobile-dock`, `layout/page-shells`) nay có lớp `max-md:` của bộ mobile (DS2-33). Sửa chúng ở W3 thì giữ cách viết lớp ở `mobile_app_plan.md` mục 4.2 và chạy cả khổ `mobile` của Playwright.
- Hai lỗi web có từ trước đã sửa trong bản mobile, nay có trên `tduong-dev`: trang chủ tràn ngang ở 360 (`max-md:w-full` ở ô ảnh hero, `components/library/home-view.tsx`); tiêu đề "Bệnh đang mắc" ở chi tiết cây bị bóp 3 dòng dưới 640 (`max-sm:flex-wrap`, `components/plants/plant-detail-view.tsx`).
- `HANDOFF_CHUYEN_MAY_CLAUDE_CODE.md` không bao giờ commit (repo public). Máy này đã loại file bằng `.git/info/exclude`; commit lỡ thêm file (`3e1a176`) đã gỡ ngày 07/12, trước khi push. Chỉ commit hoặc push khi Dương yêu cầu; Conventional Commits tiếng Việt, không thêm dòng `Co-Authored-By`.

### 6.2 Môi trường đang chạy

- Dương tự chạy `next dev` (:3000), `nest start --watch` (:4000), `ai_service` (:8000). **Không chạy `nest build` hay script có build backend** (xoá `dist/` làm sập backend đang watch). `next build` chạy song song `next dev` được.
- **Không chạy `npm run schema:log`** (và các script `migration:*` của `package.json`) khi backend dev đang chạy: chúng gọi `nest build` trước. Kiểm schema bằng SQL chỉ đọc qua `docker exec postgres_db psql`.
- Migration chạy bằng CLI TypeORM trên `dist/`: `node --env-file-if-exists=.env node_modules/typeorm/cli.js migration:run -d dist/database/data-source.js`.
- Không đọc, in hay commit `.env`. Node ở `/opt/homebrew/opt/node@24/bin` (thêm vào `PATH` nếu shell không thấy `node`).

### 6.3 Test tự động

- **Backend e2e chạy trên CSDL dev thật**, AI và lưu ảnh được thay bằng bản giả (`overrideProvider`). Dữ liệu mang tiền tố của lần chạy, email `…@example.test`, xoá ở `afterAll`. Test mới theo đúng cách này. Dashboard e2e từng fail khi chạy song song: gặp lại thì chạy riêng file đó hoặc `--no-file-parallelism` trước khi kết luận lỗi.
- **Playwright** chạy 1 worker trên Google Chrome đã cài (`channel: "chrome"`).
  - **Không dùng chung trạng thái đăng nhập giữa các test:** refresh token xoay vòng mỗi lần làm mới, token cũ bị từ chối. Mỗi test tự đăng nhập (qua API `POST /auth/login` hoặc qua màn đăng nhập). Access token chỉ ở bộ nhớ.
  - Thư mục `frontend/e2e/.auth/` (nếu dùng) đã nằm trong `.gitignore`; không đưa cookie, token vào evidence.
  - Ngôn ngữ giao diện lưu ở `localStorage["locale"]` và `users.locale`; đặt trước khi mở trang bằng `page.addInitScript`.
  - **Khoá đăng nhập:** sai 5 lần khoá 15 phút (`AUTH_MAX_FAILED_LOGINS`, `AUTH_LOCK_MINUTES`). Ca sai mật khẩu dùng tài khoản riêng, tạo mới mỗi lần chạy.
  - ESLint `react-hooks` có thể báo nhầm hàm `use` trong fixture của Playwright: đặt tên tham số khác hoặc tắt đúng dòng.
- AI: test tự động dùng AI giả; ca nghiệm thu chẩn đoán dùng AI thật (7 mô hình, lớp lọc CLIP cần `model/gate/open_clip_model.safetensors`); ca hết thời gian chờ thì tắt `ai_service`.
- **Không sửa kết quả mong đợi để test qua.** Test case sai thì báo Dương, sửa specs hoặc test case trước.
- **Dữ liệu của W3** (chi tiết theo feature ở `docs/web_test_findings.md` mục 5). Mấy điểm dễ hỏng CSDL dev hoặc ra kết quả sai:
  - `catalog`: **không gọi M2 thật** (tắt nhãn trên toàn bộ CSDL dev); giả lập M1, M2 bằng `page.route`.
  - `my_plants`: job nhắc của backend dev chạy trên cùng CSDL, có thể gửi trước nhắc mà test vừa tạo; ca chờ job đặt `test.setTimeout` > 60 giây; TC-PLANT-059 chỉ chạy được 00:00–06:59 giờ Việt Nam.
  - `dashboard`: chỉ số theo khoảng dùng năm 2000–2001 (kiểm còn rỗng trước khi seed); chạy riêng file.
  - `diagnosis`: ảnh mẫu lấy ở `data/images/diseases/` (thư mục `data/` không vào git). Muốn đưa ảnh mẫu vào repo (`backend/test/fixtures/`, `frontend/e2e/fixtures/`) thì **hỏi Dương trước**. Ảnh 10 MB sinh trong test.
  - `auth`: tạo ADMIN và dọn dữ liệu cho Playwright bằng `docker exec postgres_db psql`; không đọc `.env` để lấy chuỗi kết nối.
- **Khối lượng W3 lớn hơn dự kiến** (≈ 250 test Playwright, ≈ 75 e2e mới): viết theo đợt feature, chạy `--project=desktop` khi viết, chạy đủ hai khổ trước khi ghi report.

### 6.4 Danh sách kiểm khi review code (W2)

- **Phân quyền:** mọi endpoint có `:id` (cây, ghi chú, lịch nhắc, lượt chẩn đoán, thông báo, ảnh) chặn dữ liệu của người khác; route quản trị chặn USER.
- **Đầu vào:** DTO, phân trang (trang vượt, `pageSize` lớn), tìm kiếm có `%`, `_`, ký tự Unicode, chuỗi rỗng hoặc chỉ khoảng trắng.
- **Ảnh:** dung lượng 10 MB, định dạng giả đuôi, ảnh không phải lá (CLIP), AI chậm hoặc tắt.
- **Phiên:** xoay vòng refresh token, đăng xuất, hết hạn giữa chừng, 2 tab, `state` OAuth, **lỗi Back ở trang chọn tài khoản Google** (còn mở từ 02/12: `/login` hiện "Đã có lỗi xảy ra…").
- **Đồng thời:** bấm 2 lần, tạo trùng, job nhắc chạy ở 2 tiến trình, xoá dữ liệu đang được tham chiếu.
- **Frontend:** trạng thái tải, rỗng, lỗi, mất mạng; `?id=` sai hoặc của người khác; Back/Forward; chữ viết cứng; câu lỗi đúng specs.
- **Phụ thuộc và cấu hình:** `npm audit` (mục 4), không có throttler, CORS, cờ cookie.

## 7. Việc của đợt mobile (làm song song từ 07/12)

Ghi từ lượt rà code mobile ngày 04/12, chưa sửa. **07/12:** bản mobile đã chạy production và có trên `tduong-dev`, nên không chờ web xong nữa: Dương chốt thử iPhone vòng 1 ngày 08–09/12 song song W2, các việc dưới đây sửa gộp cùng đợt sửa W2/W3 (`mobile_app_plan.md` mục 7, bước M5b).

| # | Chỗ | Việc |
|---|---|---|
| B1 | `components/ui/button.tsx` dòng 53 | Tailwind v4 biên dịch `active:scale-[.98]` thành thuộc tính `scale`, mà `transition` khai báo `transform`: nhấn nút co lại không có chuyển động. Đổi `transform` → `scale` |
| B2 | `components/diagnosis/result-cards.tsx` dòng 154; `components/history/history-list-view.tsx` dòng 553 | Chú thích cũ ("cao 40", "mobile cỡ L"), nay nút cao 52 |
| V1 | Card trên nền trắng (trong sheet, hộp thoại, card lồng card) | Dưới 768 card không viền, không bóng: kiểm còn thấy ranh giới không |
| V2 | Seam treo | Kết quả "chưa xác định", "khoẻ"; bệnh thiếu mục; seam trắng chạm dải màu đầu card kết quả |
| V3 | `.seam-before`, `.card-notch` ngoài `@layer` | Thắng mọi lớp Tailwind trên cùng phần tử; ghi thành quy tắc |
| V4 | Trạng thái vô hiệu dưới 768 | Chip đang chọn + vô hiệu chữ xám trên nền đen; ô nhập vô hiệu có viền còn ô thường không |
| V5 | Toast nền đen | Tương phản icon trạng thái |
| V6 | Thanh chọn nhiều ở Lịch sử, 360 | Xuống 2 dòng (~140 px), có che mục cuối không |
| V7 | Sheet "Đặt lịch nhắc" ở 360 × 640 | Nút cuối với tới được không, kể cả khi bàn phím mở |
| V8 | Icon trong ô viên thuốc | Ô giờ, ngày, mật khẩu, tìm kiếm |
| V9 | Hai lỗi "để lại" của `mobile_app_plan.md` mục 5 | Segmented ở Lịch sử, ô ngày hai cột ở 360: Dương chốt sửa hay chấp nhận |
| V10 | Desktop | So ảnh trước/sau cả lớp nổi: hộp thoại, toast, focus ô nhập |

Kèm: quét đủ 24 trang (đợt mobile mới quét 19), đo tràn trong từng phần tử, thử 320 px, xoay ngang, giảm chuyển động; duyệt R1 → R16 (`mobile_app_plan.md` mục 10) trước 13/12, vì rule hiện hành đang cấm đúng những thứ code production dùng.

## 8. Chỗ specs lệch code phát hiện trong đợt

Ghi vào `docs/_shared/open_questions.md` (mã OQ mới), Dương chốt rồi mới sửa specs hoặc code. Bảng tóm tắt ở đây để theo dõi:

Đầy đủ (gồm phần chỉ sửa tài liệu, 2 lỗi code rõ, chỗ mơ hồ, nghi vấn cho W2): `docs/web_test_findings.md`.

| OQ | Feature | Tóm tắt | Trạng thái |
|---|---|---|---|
| OQ-90 | `auth` | Đăng nhập sai thì xoá ô mật khẩu | Đã chốt (05/12) |
| OQ-91 | `catalog` | `status` khi tạo bệnh: bắt buộc hay mặc định `DRAFT` | Đã chốt (05/12) |
| OQ-92 | `catalog` | Kiểm mã lớp theo mô hình và loại cây | Đã chốt (05/12) |
| OQ-93 | `catalog` | M1 lỗi còn "Chưa gán" | Đã chốt (05/12) |
| OQ-94 | `disease_library` | Hai loại tag nổi bật ở trang chủ | Đã chốt (05/12) |
| OQ-95 | `disease_library` | Ghi công ảnh CC không hiện trên màn | Đã chốt (05/12) |
| OQ-96 | `diagnosis` | Mọi 400/422 của AI thành `AI_IMAGE_REJECTED` | Đã chốt (05/12) |
| OQ-97 | `diagnosis` | Ảnh thân cây lọt lớp lọc | Đã chốt (05/12) |
| OQ-98 | `diagnosis` | Làm tròn trước khi so ngưỡng | Đã chốt (05/12) |
| OQ-99 | `diagnosis` (+ ảnh ở feature khác) | Kiểm định dạng theo `file.type` | Đã chốt (05/12) |
| OQ-100 | `diagnosis` | AI trả quá `top_k` dự đoán | Đã chốt (05/12) |
| OQ-101 | `diagnosis`, `history`, `my_plants`, `auth` | `/uploads` công khai | Đã chốt (05/12) |
| OQ-102 | `history` | Hoàn tác 5 giây tạm dừng khi rê chuột | Đã chốt (05/12) |
| OQ-103 | `my_plants`, `dashboard` | "Hôm nay" theo múi giờ nào | Đã chốt (05/12) |
| OQ-104 | `my_plants` | BR-16 mâu thuẫn BR-20 (nhắc SYSTEM) | Đã chốt (05/12) |
| OQ-105 | `dashboard` | Bấm bệnh ở xếp hạng ra cả "Chưa xác định" | Đã chốt (05/12) |
| OQ-106 | `dashboard` | API không chặn `to` sau hôm nay | Đã chốt (05/12) |

OQ-29, OQ-30 (câu chữ Claude soạn): Dương chốt giữ như đang có (05/12).

## 9. Đề xuất sửa file được bảo vệ (chờ Dương duyệt ở `/review-code`)

| # | File · chỗ | Đề xuất |
|---|---|---|
| T1 | `.claude/rules/tester/testing-rules.md` mục 3, dòng "Test UI" | "Test UI bằng Playwright Test (TD-10, chốt 04/12): `frontend/e2e/<feature>/`, tên test bắt đầu bằng mã TC, hai project 1440 và 390, mỗi test tự đăng nhập (refresh token xoay vòng). Chạy `cd frontend && npx playwright test`." |
| T2 | `testing-rules.md` mục 1 | Thêm cột "Kiểm bằng" vào bảng test case (mục 5.2 file này) |
| T3 | `technical_overview.md` mục 10, dòng TD-10 | "Playwright Test 1.65 (devDependency frontend), chạy trên Chrome · Đã chốt (04/12)" |
| T4 | `.claude/rules/frontend/fe-coding-rules.md` mục 8 | Thêm `npx playwright test e2e/<feature>` vào lệnh kiểm trước khi báo xong (khi feature có test UI) |
| T5 | `.claude/rules/frontend/ui-design-rules.md` (danh sách chỗ dùng `type-footnote`), DS 3.3 | Thêm "chú thích ảnh minh hoạ ở S3 thư viện bệnh (OQ-95)" |
| T6 | Rules nói chung | Gộp 37 đề xuất của W2 (`docs/web_code_review/*.md` mục D/F) còn khoảng 10 câu, trình sau khi sửa xong |
