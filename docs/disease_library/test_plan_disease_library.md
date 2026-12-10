# Test plan — Xem bệnh cây hay gặp (`disease_library`)

> **Trạng thái:** DRAFT (W1, 04/12) · Theo `specs_disease_library.md` (0.6), `test_case_disease_library.md` (TC-LIB-001 → 062) · Quy tắc: `.claude/rules/tester/testing-rules.md` mục 2; quy ước `docs/web_test_plan.md` mục 5, 6.

1. **Phạm vi**
   - Trong phạm vi: US-01 → US-05; BR-01 → BR-13, BR-15 (BR-14 bỏ ngày 1/12, chỉ kiểm trang chủ không còn khối cá nhân); mã chức năng LIB-01, LIB-02, LIB-03, DIAG-05 (trang chi tiết dùng chung); API L1 `GET /crops`, L2 `GET /diseases`, L3 `GET /diseases/:id`; màn S1 `/`, S2 `/library`, S3 `/library/detail?id=`.
   - Hồi quy: toàn bộ test hiện có của feature phải vẫn qua (`backend/test/library.e2e-spec.ts` 16 khối `it`, `it.each`, unit trong `backend/src/modules/catalog/library/` và `backend/src/common/sql/escape-like.spec.ts`).
   - Ngoài phạm vi:
     - LIB-04 bài viết chia sẻ (Could, chưa có trong C4) và C4 2a "Dành cho cây của bạn" (hoãn, OQ-10).
     - Bản tiếng Anh: đã có ở `test_case_i18n.md` (TC-I18N-006, 009 → 014).
     - Màn "Xem trước" của quản trị dùng lại trang chi tiết (OQ-58): test ở `catalog`.
     - Luồng chẩn đoán sau khi bấm "Chẩn đoán ngay" hoặc "Chẩn đoán cây của bạn": chỉ kiểm URL đích, phần còn lại test ở `diagnosis`.
     - Độ đúng chuyên môn của nội dung bệnh (OQ-19); hiệu năng truy vấn "Đang phổ biến" (N4 của api).
     - Không áp dụng: USER gọi route quản trị và dữ liệu của người khác (feature không có route quản trị, dữ liệu danh mục dùng chung).
2. **Loại test**
   - Unit (vitest, `cd backend && npm test`): TC-LIB-029, 030; unit DTO hỗ trợ các ca biên 011, 016, 018, 025.
   - API e2e (vitest + supertest, `cd backend && npm run test:e2e -- test/library.e2e-spec.ts`): TC-LIB-001 → 028. 10 ca mới (002, 005, 007, 010, 013, 014, 015, 019, 023, 026) thêm vào `library.e2e-spec.ts`; TC-LIB-005 cần app với `LIBRARY_TRENDING_LIMIT=3` nên đặt ở file riêng (gợi ý `backend/test/library-trending.e2e-spec.ts`).
   - UI (Playwright Test, TD-10 chốt 04/12): TC-LIB-031 → 062 ở `frontend/e2e/disease_library/` (gợi ý `home.spec.ts` 031 → 040, `list.spec.ts` 041 → 049, `detail.spec.ts` 050 → 059, `common.spec.ts` 060 → 062); tên test bắt đầu bằng mã TC. Chạy `cd frontend && npx playwright test e2e/disease_library`.
   - Frontend tĩnh: `npm run lint`, `npm run typecheck`, `npm run check:i18n` khi có sửa code ở W3.
   - Kiểm tay: không có ca nào.
3. **Môi trường**
   - Frontend `http://localhost:3000` (`next dev`), backend `http://localhost:4000/api/v1` (`nest start --watch`), Dương tự chạy. Không chạy `nest build` hay script có build backend (`web_test_plan.md` 6.2).
   - Nhánh `tduong-dev`, commit `b5b4156` lúc viết (W1); ghi commit thật vào test report khi chạy W3.
   - CSDL: Docker `postgres_db` (PostgreSQL 18, CSDL `da_2026`, locale `en_US.utf8`) và `redis_cache`. Dữ liệu thật đã nạp (`npm run seed:real -- --publish`, OQ-72), đọc ngày 04/12: 7 loại cây `ACTIVE`; 26 bệnh `PUBLISHED`, 25 bệnh có 1 ảnh, 1 bệnh không có ảnh; không bệnh nào nổi bật (OQ-74 c); không bệnh nào thiếu `causes`, `prevention`, `pathogen`.
   - Cấu hình backend khi chạy app thật: `LIBRARY_TRENDING_LIMIT=3`, `LIBRARY_TRENDING_DAYS=30`, `AI_CONFIDENCE_THRESHOLD=0.7` (0.9 trước 10/12, OQ-68). Test e2e đặt giá trị riêng trong test (ngưỡng 0.6, N = 1000 như file hiện có; TC-LIB-005 N = 3).
   - AI service: không cần (feature không gọi AI); lượt chẩn đoán cho "Đang phổ biến" do e2e chèn thẳng vào CSDL.
   - Playwright 1.65.2 trên Google Chrome đã cài (`channel: "chrome"`), 1 worker; project `desktop` 1440 × 900 và `mobile` 390 × 844; TC-LIB-060 đặt thêm khổ 360. Ngôn ngữ `vi` đặt bằng `page.addInitScript` (`localStorage["locale"]`). Evidence `docs/disease_library/evidence/<TC_ID>_<ten_ngan>.png`, hậu tố `_390` cho khổ mobile.
4. **Dữ liệu test**
   - Tài khoản:
     - e2e: USER đăng ký mới mỗi lần chạy (`e2e-lib-<thời điểm>@example.test`), ADMIN là JWT ký với `role: ADMIN` như file hiện có; xoá ở `afterAll`.
     - Playwright: USER tạo mới qua `POST /auth/register` mỗi lần chạy; ADMIN là tài khoản seed (`ADMIN_EMAIL`, `ADMIN_PASSWORD`), người chạy truyền qua biến môi trường, không ghi vào test hay evidence. Mỗi test tự đăng nhập, không dùng chung trạng thái đăng nhập (refresh token xoay vòng, `web_test_plan.md` 6.3).
   - Dữ liệu E2E (đã có trong `library.e2e-spec.ts`, tiền tố `E2E-LIB <thời điểm>`): loại cây A, B `ACTIVE`, H `HIDDEN`; bệnh `featured` (nổi bật, 2 ảnh), `trendOld` (ảnh ngoài, 2 lượt hợp lệ), `trendDeleted` (1 lượt đúng ngưỡng, đã xoá mềm), `newest` (tên có `%`), `lowProb` (lượt 0.5999), `stale` (lượt quá 30 ngày và lượt `UNCERTAIN`), `draft`, `hidden` (có lượt), `otherCrop` (cây B), `inHiddenCrop` (cây H).
   - Dữ liệu e2e thêm cho ca mới: 4 bệnh có 13, 12, 11, 10 lượt và 1 bệnh `HIDDEN` 20 lượt (005); loại cây C có 1 bệnh, nhóm tác nhân không bệnh hiển thị nào khác dùng (023); 1 lượt `DISEASE` của bệnh sẽ chuyển `HIDDEN` (026). Cùng tiền tố, xoá ở `afterAll`.
   - Dữ liệu thật dùng trong ca (tra theo tên, id có thể khác giữa các máy):

     | Ca | Dữ liệu |
     |---|---|
     | 013, 014, 043, 045 | "Mốc sương trên cà chua", "Mốc sương trên khoai tây" (tìm "mốc sương" ra 2) |
     | 042, 043 | Cà chua có 9 bệnh |
     | 050, 051, 056, 060, 062 | "Mốc sương trên cà chua": Cà chua, nhóm `OOMYCETE` "Nấm noãn", `HIGH`, tác nhân "Phytophthora infestans (oomycete)" |
     | 051, 053 | `LOW` "Cháy lá dạng vằn trên lúa (leaf scald)" (bệnh duy nhất không có ảnh); `MEDIUM` "Sọc lá vi khuẩn trên lúa" |
     | 054 | "Đốm vi khuẩn trên ớt chuông" (bệnh duy nhất của Ớt chuông, `BACTERIA`), liên quan: "Sọc lá vi khuẩn trên lúa", "Đốm vi khuẩn trên cà chua" |

   - "Đang phổ biến" trên dữ liệu thật đổi theo lượt chẩn đoán dev (04/12, ngưỡng 0.9: "Cháy lá lớn trên ngô" và "Xoăn vàng lá cà chua do TYLCV" 2 lượt; "Đốm than đen trên lá lúa (leaf smut)" 1 lượt, thắng hoà theo id). Ca UI so với response API lúc chạy, không cố định danh sách.
   - Giả lập (Playwright `page.route`, response đúng hợp đồng `api_disease_library.md`): L2 rỗng `total: 0`; L1, L2, L3 lỗi 500 `INTERNAL_ERROR`; trả chậm 3 giây; L3 có `causes`, `prevention`, `pathogen` null; L3 có 3 ảnh; L3 `related: []`; L3 404 `DISEASE_NOT_FOUND`. Dùng cho trạng thái không dựng được bằng dữ liệu thật (không thể bỏ công khai cả 26 bệnh của CSDL dev).
5. **Tiêu chí**
   - PASS khi 100% TC-LIB qua, không còn lỗi mức Chặn, và test hiện có của feature vẫn qua.
   - Mức lỗi: Chặn (lộ bệnh nháp hoặc bị ẩn, xem được khi chưa đăng nhập, lỗi 500 với đầu vào hợp lệ); Quan trọng (sai thứ tự hoặc sai nhãn "Đang phổ biến", sai câu so với specs, mất bộ lọc); Nhỏ (hiển thị, bố cục).
   - Ca có `LỆCH-n` chỉ kết luận sau khi Dương chốt hướng sửa (sửa code, hoặc sửa specs rồi sửa ca). Không sửa kết quả mong đợi để test qua (`web_test_plan.md` 6.3).
   - TC-LIB-060 ở khổ 360 sẽ FAIL tới khi áp bản sửa trang chủ đã có trên `mobile-pwa` (`web_test_plan.md` 6.1).
   - Dừng khi: backend hoặc CSDL không chạy; dữ liệu thật khác mục 4 (ít hơn 26 bệnh công khai hoặc 7 loại cây) thì nạp lại trước; `afterAll` của e2e lỗi để lại dữ liệu tiền tố `E2E` thì dọn trước khi chạy tiếp.
6. **Rủi ro**
   - OQ-29 (câu dự phòng "Vui lòng đăng nhập", "Dữ liệu không hợp lệ", "Không tìm thấy dữ liệu", "Đã có lỗi xảy ra, vui lòng thử lại sau") còn "Chờ Dương duyệt": đổi câu thì sửa các ca 011, 016, 018, 024, 025, 027, 038, 048, 057, 059.
   - OQ-06, OQ-68: ngưỡng 0.9 là giá trị tạm; đổi ngưỡng làm đổi nhãn "Đang phổ biến" trên dữ liệu thật (ca tự động đặt ngưỡng riêng nên không ảnh hưởng).
   - Nội dung 26 bệnh là dữ liệu tạm: nguồn nội dung chưa chốt (OQ-19), dữ liệu còn thiếu (OQ-74: ảnh `Rice_1`, không bệnh nào nổi bật). Ca UI chỉ kiểm khớp API, không kiểm nội dung; thứ tự "nổi bật" chỉ kiểm bằng dữ liệu e2e (003).
   - Lượt chẩn đoán dev thay đổi làm đổi 4 thẻ trang chủ và nhãn "Đang phổ biến": ca so với response API lúc chạy.
   - e2e chạy trên CSDL dev thật (`web_test_plan.md` 6.3): khi các file e2e chạy song song, dữ liệu test của file khác có thể lẫn vào ca đọc toàn danh sách (002, 013, 014, 015, 019). Gặp lệch thì chạy riêng file hoặc `--no-file-parallelism` trước khi kết luận lỗi.
   - Chỗ lệch specs ↔ tài liệu kỹ thuật ↔ code chưa chốt: LỆCH-1 → LỆCH-5 (`test_case_disease_library.md`, cuối file).
   - TD-39 (mô hình chờ golden test) không ảnh hưởng vì feature không gọi AI.
7. **Lịch:** W3, thứ tự ở `docs/web_test_plan.md` mục 3 (sau `catalog`, trước `diagnosis`); review code W2 làm trước.
