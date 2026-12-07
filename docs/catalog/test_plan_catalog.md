# Test plan — Quản lý danh mục cây trồng & bệnh (`catalog`)

> **Trạng thái:** DRAFT (W1, 04/12) · Sinh từ `specs_catalog.md` (phiên bản 0.3), `api_catalog.md`, `design_system/screens/catalog.md` · Test case: `test_case_catalog.md` (`TC-CAT-001` → `095`) · Quy tắc: `.claude/rules/tester/testing-rules.md` mục 2, `docs/web_test_plan.md` mục 5, 6.

1. **Phạm vi**
   - Trong phạm vi: UC06; FL ADM-01 (loại cây), ADM-02 (bệnh, mã lớp mô hình); US-01 → US-07, BR-01 → BR-19 của specs; API C1 → C5, B1 → B7, M1, M2; màn S1 → S6. Tổng 95 ca.
   - Hệ quả sang feature khác, chỉ kiểm phần do danh mục gây ra: thư viện bệnh (L1, L3) khi ẩn bệnh, ẩn loại cây (020, 035, 073); lịch sử tra cứu (H1, D2) khi ẩn bệnh, đổi hoặc ngừng dùng mã lớp (076, 084, 088).
   - Ngoài phạm vi:
     - Phần nhập bản tiếng Anh ở form loại cây, form bệnh (i18n P5): `TC-I18N-026` → `029`. Câu lỗi tiếng Anh: `test_case_i18n.md`.
     - ADM-07 (specs mục 7, mức Could).
     - Chất lượng mô hình, AI thật: M1, M2 dùng AI giả; nghiệm thu mô hình thuộc `diagnosis`.
     - Độ đúng chuyên môn của nội dung bệnh thật (OQ-19, OQ-74 chưa chốt).
     - Lưu ảnh lên S3 (LỆCH-6): chỉ kiểm `LocalDiskStorage`.
     - "ADMIN dùng chức năng USER" và "dữ liệu của người khác": danh mục không có dữ liệu thuộc riêng người dùng; phủ ở `auth`, `disease_library`.
2. **Loại test**
   - Unit (vitest), backend: DTO, `parseImageLayout`, `assignLabel`, `ModelLabelsService`, `LocalDiskStorage`. Ca 012, 037, 039, 040, 050 và phần unit của 046, 075, 085.
     - Lệnh: `cd backend && npm test -- src/modules/catalog src/modules/diagnosis/labels src/common/storage`.
   - API e2e (vitest + supertest): `backend/test/catalog.e2e-spec.ts`. Ca "Mới: e2e" viết thêm vào file này, dựng dữ liệu theo cách sẵn có của file.
     - Lệnh: `cd backend && npm run test:e2e -- test/catalog.e2e-spec.ts`.
   - UI (Playwright): `frontend/e2e/catalog/`, chia nhóm `permissions`, `crops`, `disease-list`, `disease-form`, `preview`, `labels`, `layout` (`<nhóm>.spec.ts`). Tên test bắt đầu bằng mã, ví dụ `test("TC-CAT-021 · Ẩn loại cây còn bệnh công khai", …)`.
     - Lệnh: `cd frontend && npx playwright test e2e/catalog`; chạy một khổ: thêm `--project=desktop` hoặc `--project=mobile`.
   - Frontend tĩnh: `npm run lint`, `npm run typecheck`, `npm run check:i18n`, `npm run build` (`next build` chạy song song `next dev` được).
   - Không có ca "Tay".
   - Hồi quy: toàn bộ unit (mốc W0 392/392) và e2e (246/246) vẫn qua sau khi thêm test.
3. **Môi trường**
   - Frontend `http://localhost:3000` (`next dev`), backend `http://localhost:4000/api/v1` (`nest start --watch`), do Dương chạy. Không chạy `nest build` hay script có build backend.
   - CSDL: Docker `postgres_db` (CSDL dev, đã chạy `npm run seed` và `npm run seed:real`); Redis `redis_cache`.
   - Nhánh `tduong-dev`; commit ghi ở test report (mốc W0: `b5b4156`).
   - AI và lưu ảnh:
     - e2e: thay client AI bằng `FakeAiClient` (`overrideProvider`), danh sách mã và lỗi đặt theo từng ca; lưu ảnh bằng `LocalDiskStorage` trỏ thư mục tạm.
     - Playwright: chạy trên backend dev thật. M1, M2 và các response lỗi giả lập bằng `page.route`, nên không phụ thuộc chế độ AI của backend dev.
   - Playwright 1.65.2, 1 worker, Google Chrome (`channel: "chrome"`). Project `desktop` 1440 × 900 và `mobile` 390 × 844; ca 094 thêm 360 bằng `page.setViewportSize`.
4. **Dữ liệu test**
   - Tài khoản:
     - Mỗi lần chạy tạo `ADMIN`, `USER` mới bằng `POST /auth/register` (`…@example.test`); nâng `ADMIN` bằng SQL trên `postgres_db`.
     - Mỗi test Playwright tự đăng nhập (refresh token xoay vòng). Không dùng tài khoản ADMIN seed.
   - Tiền tố lần chạy: `{P}` = `E2E-CAT <RUN>` (tên), `{L}` = `E2E_CAT_<RUN>` (mã lớp), `{C}` = `E2EC<RUN>` (mã loại cây, khớp `^[A-Z][A-Z0-9_]{1,29}$`).
   - Loại cây thử: Cây A, Cây B (`ACTIVE`), Cây H, Cây K (để ẩn, hiện), tạo qua C3. Không sửa, không ẩn 7 loại cây seed.
   - Bệnh và nhãn thử tạo qua B3, B4. Dữ liệu chẩn đoán cho 076, 079, 080, 082, 084, 088 chèn bằng SQL (`diagnoses`, `diagnosis_predictions`) cho `USER` thử.
   - Dọn dẹp: `afterAll` (e2e) và cuối mỗi file (Playwright) xoá mọi bản ghi mang tiền tố (lượt chẩn đoán, nhãn, ảnh, bệnh, loại cây, tài khoản) và tệp ảnh trong thư mục tạm.
   - Dữ liệu thật (7 loại cây, 26 bệnh, 32 nhãn): chỉ đọc; 005 và 029 dựa vào nó.
     - Đếm số dòng `crops`, `diseases`, `model_labels` không có tiền tố trước và sau lần chạy; phải bằng nhau.
     - M2 thật (084) chỉ chạy trong e2e, với AI giả trả mọi nhãn đang dùng trừ nhãn thử cần tắt, để không tắt nhãn thật. Trên UI (091), M2 luôn giả lập.
   - Ảnh mẫu, sinh trong thư mục tạm lúc chạy, không đưa vào git:
     - Hợp lệ: `ok.jpg`, `ok.png` (nhỏ); `10mb.jpg` (JPG hợp lệ đệm thêm byte, đúng 10 485 760 byte).
     - Vượt giới hạn: `10mb1.jpg` (10 485 761 byte), `11mb.jpg` (ca UI), `25mb.jpg` (vượt giới hạn cứng 20 MB của upload).
     - Sai định dạng: `anh.gif`; `gia.jpg` (nội dung GIF, đuôi `.jpg`, MIME `image/jpeg`).
   - Evidence: `docs/catalog/evidence/<TC_ID>_<ten_ngan>.png` (hậu tố `_390` cho khổ mobile); log API `api_logs_<YYYYMMDD>.txt`. Không chứa token, mật khẩu.
5. **Tiêu chí**
   - PASS khi:
     - 95/95 ca qua và không còn lỗi mức Chặn.
     - Unit, e2e của mốc W0 vẫn qua.
     - Frontend lint, typecheck, `check:i18n`, build không lỗi.
   - Ca gắn `LỆCH-n`:
     - Chạy theo kết quả mong đợi của specs. Fail vì chỗ lệch thì ghi FAIL kèm mã lệch, không sửa kết quả mong đợi.
     - Dương chốt (sửa code, hoặc sửa specs rồi sửa test case), sau đó chạy lại. Chưa chốt khi đóng W3 thì ghi `BLOCKED`.
   - Dừng khi:
     - Backend hoặc CSDL không lên.
     - Số dòng dữ liệu thật đổi sau lần chạy. Dừng, báo Dương, khôi phục trước khi chạy tiếp.
6. **Rủi ro**
   - Chỗ lệch chưa chốt:
     - Các ca có thể fail: 032, 033, 037 (LỆCH-1), 019 (LỆCH-2), 083 (LỆCH-3), 044 (LỆCH-5), 054 (LỆCH-7).
     - Unit đang có `admin-catalog.dto.spec.ts` › "thiếu trường bắt buộc: mỗi trường một câu C4 6.1" khẳng định `status` bắt buộc (ngược BR-06). Nếu sửa code theo specs thì phải sửa ca này cùng lúc.
   - OQ chưa chốt:
     - OQ-19 (nguồn nội dung), OQ-74 (dữ liệu thật thiếu số ngày tái kiểm, nổi bật, chu kỳ): không kiểm nội dung thật.
     - OQ-29 (câu dự phòng 401, 403, 404) chờ duyệt: câu ở 001, 002, 023, 068 có thể đổi.
   - i18n P5 làm sau W1, trước W3, thêm phần "Tiếng Anh" vào S2, S5:
     - Chạy lại các ca UI của form (009 → 018, 031 → 071) sau P5.
     - Selector Playwright theo vai trò và nhãn tiếng Việt, không theo vị trí.
   - CSDL dev dùng chung với Dương: chỉ tạo, ẩn, xoá bản ghi có tiền tố. M2 tác động toàn cục (tắt mọi nhãn không có trong danh sách AI), nên chỉ chạy với AI giả và danh sách đủ.
   - Không đọc được `.env` nên không biết chế độ AI của backend dev: Playwright giả lập M1, M2.
   - Phiên: refresh token xoay vòng, khoá tài khoản sau 5 lần sai. Mỗi test tự đăng nhập bằng tài khoản riêng của lần chạy.
   - Ảnh lớn gửi nhiều lần và backend không có throttler (`web_test_plan.md` mục 4): chạy tuần tự, 1 worker.
   - 046 (gửi song song) có thể không tái hiện được tranh chấp mỗi lần. Khi không tái hiện, phần unit của `label-assignment.spec.ts` vẫn phủ nhánh xử lý.
7. **Lịch:** W3, thứ tự ở `docs/web_test_plan.md` mục 3 (`catalog` chạy sau `auth`, trước `disease_library`; sau khi xong i18n P5).
