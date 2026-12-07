# Test plan — Xác thực tài khoản (`auth`)

> **Trạng thái:** DRAFT (W1, 04/12) · Theo `docs/_templates/test_plan_template.md`, `docs/web_test_plan.md` mục 4 → 6 · Test case: `test_case_auth.md`

1. **Phạm vi**
   - Trong phạm vi: US-01 → US-05, BR-01 → BR-17 của `specs_auth.md` (0.2); mã chức năng AUTH-01 → AUTH-04; API A1 → A6, U1 → U3 (`api_auth.md`); màn S1 → S4 và hai màn dùng chung "Không có quyền", "Đang kiểm tra phiên" (`design_system/screens/auth.md`). Test case `TC-AUTH-001` → `085`.
   - Hồi quy: bộ test hiện có vẫn qua (mốc W0: backend unit 392/392, API e2e 246/246, Playwright smoke 4/4).
   - Ngoài phạm vi:
     - Quên mật khẩu AUTH-05 (OQ-03 hoãn); xác minh email (OQ-02); hỏi đồng ý chia sẻ ảnh (OQ-12); xoá tài khoản, đổi email, gỡ ảnh đại diện (specs không có; chỉ có ca chặn `TC-AUTH-084`).
     - Đăng xuất mọi thiết bị khi đổi mật khẩu (N2), giới hạn tần suất theo IP (N4): specs không yêu cầu, ghi cho W2.
     - Bản tiếng Anh của câu chữ và ngôn ngữ tài khoản: `test_case_i18n.md` (TC-I18N-002 → 005, 016 → 021).
     - Lưu ảnh trên S3 thật (TD-01, TD-07 chưa làm; LỆCH-4); đóng gói Capacitor (N7); trang `/dev`; Safari (W4).
2. **Loại test**
   - Unit (vitest, `cd backend && npm test`): DTO và quy tắc mật khẩu, `AuthService` (khoá, Google), `SessionService`, `oauth-state`, guard, filter. Đã có: 7 file `*.spec.ts` của `accounts` và `common/guards`, `common/filters`. Mới: `TC-AUTH-008`, `029`, `040`, `085`.
   - API e2e (vitest + supertest, `npm run test:e2e`): `backend/test/auth.e2e-spec.ts` (Google thay bằng `FakeGoogleClient`, ảnh lưu thư mục tạm); thêm ca mới vào file này. Mới: `005`, `013`, `031`, `067`, `082`, `083`, `084`; bổ sung assert cho 8 ca ghi "bổ sung".
   - UI (Playwright, TD-10): `frontend/e2e/auth/` chia theo nhóm `register.spec.ts`, `login.spec.ts`, `lockout.spec.ts`, `google.spec.ts`, `session.spec.ts`, `access.spec.ts`, `profile.spec.ts`; tên test bắt đầu bằng mã TC. 32 ca `Mới: Playwright`, mỗi ca chạy ở `desktop` và `mobile`. Ca cần trạng thái lạ (hồ sơ lỗi, `hasPassword: false`, mạng chậm) giả lập bằng `page.route`, không sửa dữ liệu thật.
   - Tay: `TC-AUTH-045`, `046`, `050` (Google OAuth thật, không tự động được). Chụp màn 1440 và 390.
   - Frontend: `npm run lint`, `npm run typecheck`, `npm run check:i18n`, `npm run build` sau khi sửa lỗi.
3. **Môi trường**
   - Frontend `http://localhost:3000` (`next dev`), backend `http://localhost:4000/api/v1` (`nest start --watch`), CSDL Docker `postgres_db`, Redis `redis_cache` (TD-06). Không chạy `nest build` khi backend đang watch.
   - Nhánh `tduong-dev`, commit ghi lúc chạy (W1 đọc ở `b5b4156`). Migration đủ (`app.e2e-spec.ts` › "CSDL đã chạy đủ migration (không còn migration chờ)").
   - Cấu hình dùng giá trị mặc định: `AUTH_MAX_FAILED_LOGINS=5`, `AUTH_LOCK_MINUTES=15`, access token 30 phút, refresh 7 ngày (TD-16). `TC-AUTH-029` đặt giá trị riêng trong cấu hình unit test.
   - Playwright 1.65 trên Google Chrome (`channel: "chrome"`), 1 worker; project `desktop` 1440 × 900, `mobile` 390 × 844. Báo cáo `frontend/playwright-report/`.
   - AI service không dùng. Lưu ảnh: `LocalDiskStorage` (e2e: thư mục tạm; Playwright: `backend/uploads/`).
   - Google thật (ca Tay): `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL` = `http://localhost:4000/api/v1/auth/google/callback` do Dương cấu hình trong `.env` backend; màn đồng ý OAuth ở chế độ Testing có thêm tài khoản thử.
4. **Dữ liệu test**
   - Tài khoản tạo mới mỗi lần chạy, email `<tiền tố lần chạy>-<n>@example.test` (e2e: `e2e-auth-<timestamp>`; Playwright: `pw-auth-<timestamp>`), mật khẩu mẫu "matkhau1". Xoá cuối lần chạy (`afterAll` của e2e; Playwright dùng `globalTeardown` chạy `DELETE FROM users WHERE email LIKE 'pw-auth-%@example.test'` qua `docker exec postgres_db psql`, không đọc `.env`).
   - Mỗi test tự đăng nhập, không dùng chung trạng thái (refresh token xoay vòng). Ca sai mật khẩu, khoá (`025` → `030`) dùng tài khoản riêng.
   - ADMIN: e2e chèn dòng `role = 'ADMIN'` có tiền tố lần chạy (như test hiện có). Playwright (`020`, `035`, `056`, `065`): tài khoản ADMIN riêng tạo bằng script ở `globalSetup` (mật khẩu băm bcrypt 10 vòng), không dùng ADMIN của seed, không đưa mật khẩu vào evidence.
   - Tài khoản chỉ dùng Google: e2e tạo qua `FakeGoogleClient`; UI giả lập `hasPassword: false` (`079`); Google thật cho ca Tay.
   - Ảnh: JPG, PNG nhỏ hợp lệ; GIF đổi đuôi `.jpg`; `.gif` thật; JPG đúng 10 485 760 byte và 10 485 761 byte; 11 MB; 21 MB (sinh lúc chạy, không đưa vào git).
   - Đọc Redis chỉ để kiểm (`redis-cli` trong `redis_cache`, lệnh `GET`, `TTL`).
5. **Tiêu chí**
   - PASS khi 100% ca PASS, không lỗi mức Chặn, bộ test hiện có vẫn qua. Ca Tay chưa có Google thật ghi `BLOCKED` kèm lý do; `TC-AUTH-046` (lỗi đang mở) phải PASS trước khi `auth` lên `CONFIRMED`.
   - Ca gắn `LỆCH-n` chạy theo specs; nếu fail vì chỗ lệch thì ghi kết quả và mã LỆCH, chờ Dương chốt sửa code hay sửa specs, không sửa kết quả mong đợi.
   - Dừng khi: backend, CSDL hoặc Redis không chạy; còn migration chờ; câu tiếng Việt của specs bị đổi; test e2e làm hỏng dữ liệu dev ngoài tiền tố lần chạy.
6. **Rủi ro**
   - Câu dự phòng chưa duyệt: OQ-29 ("Vui lòng đăng nhập", "Bạn không có quyền thực hiện thao tác này", "Đã có lỗi xảy ra, vui lòng thử lại sau"), OQ-30 (lỗi mạng, "Bạn không có quyền truy cập trang này."), chữ ✎ "chờ duyệt" ở `screens/auth.md`. Duyệt khác đi thì sửa ca `037`, `046`, `062`, `063`, `064`, `074`.
   - 8 chỗ lệch `LỆCH-1` → `8` chờ Dương chốt; `024` sẽ fail tới khi chốt LỆCH-1.
   - Google OAuth thật cần cấu hình và tài khoản thử; lỗi Back (LỆCH-6) khó tái hiện ổn định (có thể phụ thuộc bfcache của Chrome).
   - Khoá 15 phút: chạy lại ca khoá trên cùng tài khoản sẽ hỏng; luôn tạo tài khoản mới.
   - Refresh token xoay vòng, hai tab cùng làm mới nhận 401 (N3): test UI không mở hai tab cùng phiên.
   - Backend không có throttler (N4): chạy nhiều ca đăng nhập liên tiếp không bị chặn, nhưng không phản ánh môi trường thật.
   - E2E chạy trên CSDL dev thật: dữ liệu sót khi test dừng giữa chừng; dọn theo tiền tố.
   - Sửa lỗi đụng component dùng chung với nhánh `mobile-pwa` thì ghi `web_test_plan.md` mục 7.
7. **Lịch:** W3, thứ tự ở `docs/web_test_plan.md` mục 3 (`auth` chạy đầu tiên).
