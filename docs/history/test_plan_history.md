# Test plan — Xem lịch sử tra cứu (`history`)

> **Trạng thái:** DRAFT (W1, 04/12) · Sinh từ `specs_history.md` (phiên bản 0.4) · Test case: `test_case_history.md` (`TC-HIST-001` → `080`) · Quy tắc: `.claude/rules/tester/testing-rules.md` mục 2, `docs/web_test_plan.md` mục 5, 6.3

1. **Phạm vi**
   - Trong phạm vi: US-01 → US-06, BR-01 → BR-11 của `specs_history.md`; HIST-01, HIST-02, HIST-03 (UC03). Gồm API H1 `GET /diagnoses`, H2 `POST /diagnoses/delete`, H3 `POST /diagnoses/restore`, D2 `GET /diagnoses/:id` (trường `plant`); màn S1 `/history`, S2 `/history/detail?id=`, S3 hộp thoại xoá (`design_system/screens/history.md`).
   - "Lưu vào cây trồng" (US-04, BR-06): chỉ phần đi từ màn chi tiết lịch sử và ràng buộc của A1, A2 liên quan lượt chẩn đoán (076 → 080). Quy tắc tình trạng cây, lịch nhắc, gợi ý "Đã khỏi" chi tiết thuộc `test_case_my_plants.md`.
   - Ngoài phạm vi:
     - Bản tiếng Anh của chữ và câu lỗi, tìm theo tên bệnh tiếng Anh: `test_case_i18n.md`.
     - BR-09 "Ảnh đã xoá không được dùng làm dữ liệu huấn luyện": chưa có chức năng xuất dữ liệu nào để kiểm (`api_history.md` nợ N1).
     - Tạo lượt chẩn đoán qua AI: lịch sử chỉ đọc lượt đã có; dữ liệu chèn thẳng vào CSDL (mục 4). "Chẩn đoán lại" chỉ kiểm tới bước mở `/diagnose` có loại cây chọn sẵn.
     - Bề rộng 1280, 1024, 768, 360 và hình ảnh từng pixel: kiểm ở lượt quét giao diện của W4 (`web_test_plan.md` mục 7), không nằm trong test case.
2. **Loại test**
   - Unit (vitest, `npm test`): DTO và service (025, 049, 050), đã có.
   - API e2e (vitest + supertest, `npm run test:e2e`): 21 ca đã có test, 16 ca trong `backend/test/history.e2e-spec.ts`, còn lại (006, 053, 068, 069, 080, một phần 001) ở file e2e của `diagnosis`, `plants`, `library`, `dashboard`. Viết thêm 11 ca `Mới: e2e` (004, 008, 011, 018, 021, 022, 023, 026, 036, 051, 052) vào `history.e2e-spec.ts`, cùng cách chèn dữ liệu bằng SQL.
   - UI (Playwright Test, TD-10 chốt 04/12): 45 ca `Mới: Playwright`, file `frontend/e2e/history/` chia theo nhóm (`access.spec.ts`, `list.spec.ts`, `filters.spec.ts`, `delete.spec.ts`, `detail.spec.ts`, `save-to-plant.spec.ts`); tên test bắt đầu bằng mã, vd `test("TC-HIST-054 · Xoá một mục", …)`. Lỗi API, chậm, mất mạng giả lập bằng `page.route`, `context.setOffline`; thời gian bằng `page.clock` (015, 060, 061).
   - Frontend tĩnh: `npm run lint`, `npm run typecheck`, `npm run check:i18n`, `npm run build`.
   - Tay: không có ca nào.
3. **Môi trường**
   - Frontend `http://localhost:3000` (`next dev`), backend `http://localhost:4000/api/v1` (`nest start --watch`), CSDL Docker `postgres_db` (và `redis_cache`), theo `web_test_plan.md` mục 4.
   - Nhánh `tduong-dev`, commit lúc viết `b5b4156`; report ghi commit thật lúc chạy.
   - AI: test lịch sử không gọi AI. Backend e2e thay AI và lưu ảnh bằng bản giả (`overrideProvider`) như các file e2e hiện có; `ai_service` không cần chạy.
   - Playwright: Google Chrome (`channel: "chrome"`), 1 worker, project `desktop` 1440 × 900 và `mobile` 390 × 844 (`frontend/playwright.config.ts`). Thêm cho thư mục `history`: `timezoneId: "Asia/Ho_Chi_Minh"` (nhóm thời gian và lọc ngày tính theo giờ máy, OQ-42), `localStorage["locale"] = "vi"` đặt bằng `page.addInitScript`.
   - Mỗi test tự đăng nhập qua `POST /auth/login` (refresh token xoay vòng, không dùng chung phiên). Ca của ADMIN đăng nhập xong vào `/admin` rồi mới mở `/history`.
   - Không chạy `nest build` hay `npm run seed*` (có bước build, xoá `dist/` làm sập backend đang watch). Không đọc `.env`.
4. **Dữ liệu test**
   - **Cách tạo:** tài khoản tạo bằng `POST /auth/register`, email `e2e-hist-<run>-<vai>@example.test`; ADMIN đổi `role` bằng SQL. Lượt chẩn đoán, dự đoán, cây chèn bằng SQL (Playwright: `docker exec postgres_db psql …` trong `globalSetup` của `e2e/history/`, không thêm thư viện), tên mang tiền tố `E2E-HIST <run>`. Dọn ở `afterAll`/`globalTeardown` theo email và tiền tố. Ca có xoá hoặc gắn cây (054 → 066, 076 → 079) dùng bộ dữ liệu riêng của từng test, không làm hỏng dữ liệu của ca khác.
   - **Danh mục:** loại cây và bệnh thật đã nạp bằng `seed:real` (Cà chua, Lúa, Ngô…). "Bệnh X" là một bệnh Cà chua đã công khai, có `symptoms`, `treatment`; `<từ khoá X>` là một từ trong tên bệnh X. Backend e2e tự tạo loại cây, bệnh (có tên chứa `%`, `_`) và nhãn riêng như `history.e2e-spec.ts` hiện có.
   - **Ảnh:** hai ảnh lá khác nhau chép từ `data/images/diseases/` vào `backend/uploads/e2e-hist/<run>/` (một làm ảnh gốc, một làm ảnh đã chỉnh); mọi lượt UI trỏ tới hai khoá này.
   - **Mốc thời gian:** `T` = 10:00 giờ Việt Nam ngày chạy; `created_at` tính theo `T`.
   - **USER A** (25 lượt hiện trong lịch sử):

     | Mã | Dạng kết quả | Loại cây | Hạng 1 (xác suất) | Thời điểm | Gắn cây |
     |---|---|---|---|---|---|
     | `A-DIS1` | `DISEASE` | Cà chua | bệnh X (0,8199), có hạng 2, 3 | T − 2 giờ | `P1` |
     | `A-HEAL` | `HEALTHY` | Cà chua | nhãn khoẻ (0,9) | T − 1 ngày | — |
     | `A-UNC` | `UNCERTAIN` | Cà chua | bệnh X (0,41) | 00:01 ngày T − 6 | — |
     | `A-DIS2` | `DISEASE` | Lúa | bệnh Y của Lúa (0,7) | 23:59 ngày T − 7 | — |
     | `A-SAME1`, `A-SAME2` | `DISEASE` | Cà chua | bệnh Z (0,75) | cùng `created_at`, T − 20 ngày | — |
     | 19 lượt khác | xen kẽ 3 dạng | Cà chua, Lúa | — | T − 30 → T − 60 ngày | — |
     | `A-FAIL`, `A-PROC` | `FAILED`, `PROCESSING` | Cà chua | — | T − 1 giờ | — |
     | `A-DEL` | `DISEASE`, đã xoá mềm | Cà chua | bệnh X | T − 2 ngày | — |

     Lượt Lúa trong 7 ngày gần nhất chỉ có `A-DIS2`. Cây của A: `P1` "Cà chua ban công" (Cà chua, `DISEASED`), `P2` "Cà chua sân thượng" (Cà chua, `NOT_DIAGNOSED`, chưa có lượt), `P3` "Lúa ruộng" (Lúa, `NOT_DIAGNOSED`).
   - **USER B:** `B-1`, `B-2` (`DISEASE`, Cà chua); cây `PB`.
   - **USER C:** chỉ có 1 lượt `FAILED`, 1 lượt `PROCESSING` (039).
   - **USER D:** 105 lượt `COMPLETED` (058).
   - **USER E:** tạo mới trong 065, 2 lượt.
   - **ADMIN:** `AD-1` (T), `AD-2` (T − 1 ngày).
5. **Tiêu chí**
   - PASS khi 100% test case `TC-HIST-001` → `080` qua (ca `BLOCKED` phải có lý do và được Dương chấp nhận), không còn lỗi mức Chặn.
   - Hồi quy: `npm test`, `npm run test:e2e` của backend qua toàn bộ (mốc W0: 392 và 246); frontend lint, typecheck, `check:i18n`, build không lỗi; `npx playwright test e2e/history` qua ở cả `desktop` và `mobile`.
   - Evidence: `docs/history/evidence/<TC_ID>_<ten_ngan>.png` (hậu tố `_390` cho khổ mobile) cho mọi ca UI; không có token, cookie trong ảnh hay log.
   - Dừng và báo Dương ngay khi: một ca phân quyền (001 → 009) fail, tức lộ hoặc sửa được dữ liệu của người khác (mức Chặn); xoá làm mất dữ liệu thật (không hoàn tác được, `deleted_at` của lượt không liên quan bị đổi); môi trường mục 3 không chạy.
   - Không sửa kết quả mong đợi để test qua. Ca có `LỆCH-n` fail vì code làm khác specs thì ghi FAIL kèm mã, chờ Dương chốt (`web_test_plan.md` mục 8).
6. **Rủi ro**
   - **LỆCH-1, 2, 3** (cuối `test_case_history.md`) chưa chốt. LỆCH-3 làm bước 3 của 061 nhiều khả năng FAIL (toast "Hoàn tác" dừng đếm khi rê chuột).
   - **OQ-29** (câu dự phòng "Không tìm thấy dữ liệu", "Dữ liệu không hợp lệ", "Đã có lỗi xảy ra, vui lòng thử lại sau") còn "Chờ Dương duyệt": nhiều kết quả mong đợi dựa trên các câu này.
   - **OQ-44:** nhãn cho trình đọc màn hình ("Xoá lần tra cứu: <tiêu đề>", "Lọc theo dạng kết quả") còn chờ Dương xem; 054 kiểm `aria-label` theo bản hiện có.
   - **Phụ thuộc `my_plants`:** 051, 059, 076 → 080 dùng A1, A2 và dòng thời gian của cây. W3 chạy `history` trước `my_plants`; lỗi nằm ở `my_plants` thì ghi `BLOCKED` kèm mã lỗi.
   - **Câu "Ngày không hợp lệ"** (032) là câu chung của `DateField` (DS 7.2), không có trong specs hay `screens/history.md`.
   - **Thời gian:** debounce 300 ms, toast 5 giây, nhóm "Hôm nay / 7 ngày qua" nhạy giờ chạy và múi giờ. Dùng `page.clock` và `timezoneId`, không dùng `waitForTimeout`.
   - **CSDL dev thật** dùng chung với Dương: test hỏng giữa chừng có thể để lại dữ liệu; dọn tay theo email `e2e-hist-%@example.test` và tiền tố `E2E-HIST`.
   - Bản build không có throttler; không ảnh hưởng ca của feature này.
7. **Lịch:** W3, thứ tự ở `docs/web_test_plan.md` mục 3 (sau `diagnosis`, trước `my_plants`). Viết 11 ca `Mới: e2e` và 45 ca `Mới: Playwright` trong W3, trước khi chạy `/run-tests history`.
