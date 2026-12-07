# Test plan — Xem dashboard & báo cáo (`dashboard`)

> **Trạng thái:** DRAFT (W1, 04/12) · Sinh từ `specs_dashboard.md` (phiên bản 0.4), `api_dashboard.md` (0.3), `design_system/screens/dashboard.md` · Quy tắc: `.claude/rules/tester/testing-rules.md` mục 2, `docs/web_test_plan.md` mục 5, 6.3 · Test case: `test_case_dashboard.md`

1. **Phạm vi**
   - Trong phạm vi: US-01, US-02, US-03; BR-01 → BR-06, BR-08, BR-09; các chỉ số Bảng 4.12 còn làm (cách tính theo OQ-63); khoảng thời gian (OQ-61), tài khoản được đếm (OQ-62), chi tiết chỉ số (OQ-64), câu chữ (OQ-65); hai API `GET /admin/dashboard` (S1), `GET /admin/dashboard/diagnoses` (S2); hai màn `/admin`, `/admin/diagnoses`. Test case `TC-DASH-001` → `064`.
   - Ngoài phạm vi: xuất báo cáo (US-04, hoãn OQ-11); "Tổng số người dùng" (hoãn OQ-25); "Tỷ lệ đánh giá đúng" và danh sách lượt bị đánh giá Sai (bỏ OQ-14); BR-07 (bỏ OQ-12); ADM-06 (hoãn). Bản tiếng Anh và định dạng số theo ngôn ngữ (`test_case_i18n.md`, TC-I18N-034). Độ chính xác của mô hình AI (nhóm AI). Hiệu năng truy vấn với dữ liệu lớn. Trình duyệt ngoài Chrome (Safari ở W4 của `i18n`).
2. **Loại test**
   - Unit (vitest): `src/modules/dashboard/dashboard-range.spec.ts`, `dto/dashboard.dto.spec.ts` (có sẵn); thêm 016 (`DashboardService` với `DataSource` giả).
   - API e2e (vitest + supertest): `backend/test/dashboard.e2e-spec.ts` (có sẵn 19 ca); thêm phần "Mới: e2e" của 001, 009, 011, 012, 014, 015, 017, 018, 021, 023, 024, 027, 028, 031, 032, 034, 035, 036, theo đúng cách của file hiện có (dữ liệu chèn bằng SQL, tiền tố lần chạy, xoá ở `afterAll`).
   - UI (Playwright Test, TD-10): `frontend/e2e/dashboard/` (gợi ý: `access.spec.ts` 003 → 005; `overview.spec.ts` 037, 038, 048, 049, 052 → 055; `range.spec.ts` 039 → 045, 063; `states.spec.ts` 046, 047, 050, 051, 062; `diagnoses.spec.ts` 056 → 061, 064). Tên test bắt đầu bằng mã TC. Ca trạng thái (tải, lỗi, so sánh kỳ trước) giả response bằng `page.route`; ca số liệu dùng backend thật và dữ liệu seed.
   - Kiểm tĩnh frontend: `npm run lint`, `npm run typecheck`, `npm run check:i18n`. Không có test UI bằng tay (cột "Kiểm bằng" không có `Tay`).
3. **Môi trường**
   - Frontend `http://localhost:3000` (`next dev`), backend `http://localhost:4000/api/v1` (`nest start --watch`), do Dương tự chạy (`web_test_plan.md` mục 6.2).
   - Nhánh `tduong-dev`, commit nền `b5b4156`. CSDL Docker `postgres_db` (PostgreSQL 18, đã chạy đủ migration), `redis_cache`. CSDL dev đã có dữ liệu thật (xem mục 4 cách tránh lẫn).
   - AI service: không dùng. Dashboard chỉ đọc; lượt chẩn đoán test chèn bằng SQL với `model_version` tự đặt. Test e2e thay AI và lưu ảnh bằng bản giả như các file e2e khác.
   - Playwright 1.65.2, Google Chrome (`channel: "chrome"`), 1 worker; project `desktop` 1440 × 900 và `mobile` 390 × 844. File dashboard đặt `test.use({ timezoneId: "Asia/Ho_Chi_Minh" })` (riêng 041 dùng `"UTC"`) và `localStorage["locale"] = "vi"` bằng `page.addInitScript`. Mỗi test tự đăng nhập qua `POST /auth/login` hoặc màn đăng nhập (refresh token xoay vòng, không dùng chung phiên).
   - Lệnh: `cd backend && npx vitest run src/modules/dashboard`; `cd backend && npx vitest run --config ./vitest.config.e2e.ts test/dashboard.e2e-spec.ts` (chạy riêng file); `cd frontend && npx playwright test e2e/dashboard [--project=desktop]`.
4. **Dữ liệu test**
   - **Cách tránh lẫn với dữ liệu dev:** chỉ số theo khoảng dùng các khoảng năm 2000–2001 (CSDL dev không có lượt hay tài khoản nào), nên so được con số tuyệt đối. Trước khi seed, gọi S1 cho từng khoảng D1, D2, D4, D5, R0: phải có `total = 0`, `newUsers.current = previous = 0`; sai thì dừng, ghi `BLOCKED` (có dữ liệu sót). `byCrop`, `publishedByCrop`, `topDiseases` lọc theo id loại cây, bệnh của lần chạy. `publishedTotal` so phần chênh lệch trước/sau khi seed (017). `modelVersion` là giá trị toàn hệ thống: seed D3 với thời điểm hiện tại và không ai dùng app trong lúc chạy (015).
   - **Đặt tên và dọn dẹp:** tiền tố `E2E-DASH {run}` cho tên loại cây, bệnh; `class_code` `E2E_DASH_{run}_…`; email `e2e-dash-{run}-…@example.test`; `model_version` `e2e-dash-{run}-…`. Xoá ở `afterAll` (e2e) hoặc `globalTeardown` (Playwright) theo đúng thứ tự `diagnoses` → `model_labels` → `diseases` → `crops` → `users`. Seed bằng SQL qua `DataSource` hoặc `pg` của backend (W3 chọn, nên dùng chung một hàm cho e2e và Playwright); **không** dùng `npm run seed*` (chạy `nest build`, làm sập backend đang watch).
   - **Tài khoản:** USER đăng ký qua `POST /auth/register` rồi đặt `created_at` bằng SQL; ADMIN của lần chạy đăng ký như USER rồi `UPDATE users SET role = 'ADMIN'` (như `dashboard.e2e-spec.ts`). Mật khẩu test dùng chung trong code test, không đưa vào evidence. Không dùng ADMIN seed thật.
   - **D1** (giống `dashboard.e2e-spec.ts`): khoảng `2001-03-01T00:00:00+07:00` → `2001-03-08T00:00:00+07:00` (giao diện `?from=2001-03-01&to=2001-03-07`), kỳ trước từ 22/02/2001.
     - Tài khoản: u1 USER tạo 02/03/2001 09:00; u2 USER 06/03 09:00; u3 USER 25/02 09:00 (kỳ trước); ADMIN tạo 03/03 09:00 (giờ VN).
     - Loại cây A `ACTIVE`, B `HIDDEN`, C `HIDDEN`. Bệnh: Bệnh A, Bệnh B (cây A, `PUBLISHED`), Bệnh C (cây B, `DRAFT`), Bệnh D (cây A, `DRAFT`). Nhãn: `healthyA`, `a`, `b`, `c`, `d` (theo bệnh cùng tên).
     - Lượt (giờ VN; `completed_at = created_at + 2 giây`, riêng k7 + 8 giây; `inference_ms = 10`):

       | Lượt | Người | Cây | Thời điểm | Trạng thái / dạng | Nhãn hạng 1, xác suất | Ghi chú |
       |---|---|---|---|---|---|---|
       | k1 | u1 | A | 01/03 00:30 | COMPLETED / DISEASE | a, 0,95 | 17:30 28/02 UTC |
       | k2 | u1 | A | 03/03 09:00 | COMPLETED / DISEASE | a, 0,91 | Xoá mềm |
       | k3 | u2 | A | 03/03 15:00 | COMPLETED / DISEASE | b, 0,92 | |
       | k4 | u2 | A | 04/03 08:00 | COMPLETED / DISEASE | b, 0,88 | |
       | k5 | u2 | A | 04/03 09:00 | COMPLETED / DISEASE | d, 0,93 | |
       | k6 | u2 | A | 05/03 10:00 | COMPLETED / HEALTHY | healthyA, 0,97 | |
       | k7 | ADMIN | B | 07/03 23:30 | COMPLETED / UNCERTAIN | c, 0,40 | Phản hồi 8 giây |
       | failed | u1 | A | 02/03 10:00 | FAILED | — | Không đếm |
       | processing | u1 | A | 02/03 11:00 | PROCESSING | — | Không đếm |
       | atTo | u3 | A | 08/03 00:00 | COMPLETED / DISEASE | a, 0,99 | Đúng `to`, không đếm |
       | beforeFrom | u3 | A | 28/02 23:59:59 | COMPLETED / DISEASE | a, 0,99 | Không đếm |

     - Kết quả tính tay: `total` 7; `byResult` 5 / 1 / 1; `daily` 1, 0, 2, 2, 1, 0, 1; `newUsers` 2 / 1 / 100; `activeUsers` 2; `avgConfidence` 0,8514; `uncertainRate` 0,1429; `avgResponseMs` 2857; `topDiseases` Bệnh A 2, Bệnh B 2, Bệnh D 1; `byCrop` A 6, B 1. Trên màn: 85,1 %; 14,3%; 2,9 giây; chú giải 71,4% / 14,3% / 14,3%.
   - **D2:** khoảng `2001-04-01T00:00:00+07:00` → `2001-04-08T00:00:00+07:00`. u4, u5, u6 USER tạo 01/01/2001. Cây P `ACTIVE` (bệnh E, F, G, H, I, K, `PUBLISHED`, mỗi bệnh một nhãn, thêm `healthyP`); cây Q `ACTIVE` (bệnh M, nhãn m; không có lượt nào `crop_id = Q`). Mọi lượt `crop_id = P`, của u4 trừ khi ghi khác:
     - DISEASE (xác suất 0,95): E × 3 (e1 đúng `2001-04-01T00:00:00+07:00`), F × 2, G × 2 (một lượt của u6, đã xoá mềm), H, I, K × 1, m1 nhãn m (bệnh M của cây Q) × 1 → 11 lượt.
     - UNCERTAIN (xác suất 0,5): 1 lượt nhãn E, 3 lượt nhãn K. HEALTHY: 1 lượt nhãn `healthyP`. u5: đúng 1 lượt FAILED.
     - Kết quả: `total` 16; `byResult` 11 / 1 / 4; `byCrop` P 16, Q 0; `topDiseases` E 3, F 2, G 2, H 1, I 1; `activeUsers` 2 (u4, u6); `newUsers` 0 / 0 / `null`.
   - **D3** (trạng thái hiện tại, không theo khoảng): cây R `ACTIVE` có 2 bệnh `PUBLISHED`, 1 `DRAFT`, 1 `HIDDEN`; cây S `HIDDEN` không có bệnh. Lượt của u4 trên cây R: v1 COMPLETED `e2e-dash-{run}-v1` tạo lúc hiện tại − 3 phút; v2 COMPLETED `…-v2` lúc hiện tại − 2 phút; vf FAILED `…-failed` lúc hiện tại − 1 phút (cả ba `completed_at = created_at + 2 giây`). Ba lượt này nằm trong 30 ngày gần nhất của CSDL dev cho tới khi dọn.
   - **D4:** khoảng 01/05 → 03/05/2001 (`to = 2001-05-04T00:00:00+07:00`): 1 lượt HEALTHY, 1 lượt UNCERTAIN (nhãn E), cây P.
   - **D5:** khoảng 01/06 → 07/06/2001: 25 lượt COMPLETED / DISEASE (cây P, nhãn E), mỗi giờ một lượt từ 08:00 02/06/2001.
   - **R0** (rỗng): `2000-01-01T00:00:00+07:00` → `2000-01-04T00:00:00+07:00` (giao diện `?from=2000-01-01&to=2000-01-03`).
   - Ảnh: `processed_image_url` của lượt seed là khoá giả (`e2e/<lượt>.jpg`), ảnh không tải được và hiện dự phòng; 058 kiểm `src`. Evidence S2 chỉ chụp dữ liệu của lần chạy (CSDL dev có ảnh chân dung người, design S2 "Ghi chú khi code").
5. **Tiêu chí**
   - PASS khi 100% test case qua, không có lỗi mức Chặn, và bộ test hiện có vẫn qua (19 ca e2e của `dashboard.e2e-spec.ts`, 2 file unit). Frontend `lint`, `typecheck`, `check:i18n` 0 lỗi. Có evidence 1440 và 390 cho 037, 048, 055, 056, 058, 061, 064 (`docs/dashboard/evidence/<TC_ID>_<ten_ngan>.png`, thêm `_390`).
   - Ca có `LỆCH-n` chưa được Dương chốt trước W3: ghi `BLOCKED` kèm mã lệch, không sửa kết quả mong đợi theo code.
   - Dừng khi: kiểm tra trước khi seed thấy khoảng 2000–2001 có dữ liệu ngoài lần chạy; backend :4000 không chạy hoặc thiếu migration; lỗi ở phân quyền (001 → 004) thì dừng và báo ngay.
6. **Rủi ro**
   - Lệch chưa chốt (cuối `test_case_dashboard.md`): LỆCH-1 (053) và LỆCH-3 (028) sẽ FAIL với code hiện tại; LỆCH-2 đổi kết quả 024 (c) nếu Dương giữ dung sai 1 giờ; LỆCH-4, 5, 6 chỉ cần sửa specs.
   - Câu chưa duyệt: OQ-29 ("Vui lòng đăng nhập", "Bạn không có quyền thực hiện thao tác này", "Dữ liệu không hợp lệ"), OQ-30 ("Bạn không có quyền truy cập trang này.", "Không kết nối được máy chủ. Kiểm tra mạng và thử lại.") còn "Chờ Dương duyệt"; các câu "✎ mới khi code" của design ("Chưa có lượt phát hiện bệnh trong khoảng thời gian này", "0,0% so với kỳ trước") ghi "chờ Dương xem". Đổi câu thì sửa test case trước khi chạy.
   - [AI] Nhóm AI chưa duyệt nhóm chỉ số "Chất lượng mô hình" (specs mục 8): cách tính độ tin cậy trung bình, tỷ lệ "Chưa xác định" có thể đổi. Ngưỡng 0.9 tạm (OQ-68) không ảnh hưởng vì `result_type` đã lưu sẵn ở lượt.
   - Chạy song song: dashboard đếm trên toàn hệ thống. Dashboard e2e từng fail khi chạy song song (`web_test_plan.md` mục 6.3); nghi do test "phiên bản mô hình và số bệnh công khai không theo khoảng (OQ-63)" đọc lượt mới nhất toàn hệ thống trong khi file e2e khác đang chèn lượt. Chạy riêng file hoặc `--no-file-parallelism` trước khi kết luận lỗi; không chạy Playwright cùng lúc với backend e2e; không dùng app khi chạy 015, 017.
   - Dọn dữ liệu hỏng (lỗi giữa chừng ở `afterAll`) để lại lượt năm 2001 làm sai lần sau: kiểm tra trước khi seed (mục 4) và xoá theo tiền tố.
   - Ngày "hôm nay" của các ca 005, 027, 028, 039, 044, 045: không chạy sát 00:00 giờ máy.
   - Không chạy `nest build` hay script có build backend (`npm run seed*`, `migration` qua `dist/` sau build) trong lúc backend watch.
7. **Lịch:** W3, thứ tự ở `docs/web_test_plan.md` mục 3 (`dashboard` chạy sau cùng, sau khi dữ liệu của các feature trước đã ổn).
