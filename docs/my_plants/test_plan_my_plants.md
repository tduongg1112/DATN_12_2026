# Test plan — Cây trồng của tôi (`my_plants`)

> **Trạng thái:** DRAFT (W1, 04/12) · Sinh từ `specs_my_plants.md` (phiên bản 0.5) · Quy tắc: `.claude/rules/tester/testing-rules.md` mục 2, `docs/web_test_plan.md` mục 5, 6. Test case: `test_case_my_plants.md`.

1. **Phạm vi**
   - Trong phạm vi: US-01 → US-12, BR-01 → BR-20 của `specs_my_plants.md`; PLANT-01 → 06, NOTI-01 → 03; test case `TC-PLANT-001` → `108`. Gồm hồ sơ cây, dòng thời gian, ghi chú chăm sóc, tình trạng sức khoẻ, lịch nhắc (gợi ý tưới, bón; lịch mặc định "Kiểm tra lại cây"; lịch người dùng đặt), job gửi nhắc và thông báo trong ứng dụng (chuông, trang `/notifications`).
   - Phần của feature khác được dùng lại (gắn lượt A1, A2; chẩn đoán từ hồ sơ D1): chỉ kiểm tác động lên cây (tình trạng, dòng thời gian, lịch mặc định).
   - Ngoài phạm vi:
     - NOTI-04 và mọi kênh ngoài ứng dụng (FCM, email), khung giờ gửi (OQ-09, OQ-82).
     - Bản tiếng Anh của câu chữ, tiêu đề nhắc, thông báo: do `test_case_i18n.md` phủ (TC-I18N-022 → 024, 033, 037).
     - Hộp "Lưu vào cây trồng của tôi" ở màn kết quả: cảnh báo khác loại cây, lỗi 409 và các ca của diagnosis, history (TC-DIAG, TC-HIST); ở đây chỉ dùng hộp đó làm bước (048, 090).
     - Giới hạn số cây mỗi người: specs không có, không viết ca.
     - Sửa, xoá lịch nhắc; xoá thông báo: specs không có chức năng này (104 chỉ kiểm không có route).
2. **Loại test**
   - Unit (vitest, `cd backend && npm test`): luật tình trạng, luật lịch nhắc, mẫu thông báo, job, DTO. Ca: 043, 050, 054, 092, 094, 097 và phần "unit:" của các ca API.
   - API e2e (vitest + supertest, `cd backend && npm run test:e2e`): `test/plants.e2e-spec.ts`, `test/reminders.e2e-spec.ts`. Ca mới viết theo cùng cách: AI client và `StorageService` giả (`overrideProvider`), dữ liệu có tiền tố theo lần chạy và dọn ở `afterAll`, `REMINDER_JOB_ENABLED=false` rồi gọi `ReminderJob.run(now)` trực tiếp. Ca 098 dựng hai app test trên cùng CSDL.
   - UI (Playwright, `cd frontend && npx playwright test e2e/my_plants`): file `frontend/e2e/my_plants/*.spec.ts`, tên test bắt đầu bằng mã TC, chạy hai project `desktop`, `mobile`; mỗi test tự đăng nhập. Dữ liệu cần lượt chẩn đoán, thông báo hay nhắc đến hạn thì chèn bằng helper SQL (`docker exec postgres_db psql`, đọc `DB_*` từ biến môi trường lúc chạy, không đọc `.env` vào repo). Ca giờ trình duyệt (081) dùng `page.clock`; ca trạng thái tải, lỗi (015, 038, 108) chặn API bằng `page.route`.
   - Tay: 042 (cần `ai_service` thật và ảnh lá thật), 059 (phải chạy trong khung 00:00 – 06:59 giờ Việt Nam). Chụp màn hình 1440 và 390.
   - Số ca:

     | Kiểm bằng | Số ca |
     |---|---|
     | Đã có test | 29 |
     | Đã có test, cần bổ sung phần "+ Mới" | 27 |
     | Mới: e2e | 14 |
     | Mới: unit | 1 |
     | Mới: Playwright | 35 |
     | Tay | 2 |
     | **Tổng** | **108** (API 66, UI 31, UI + API 5, Unit 6) |

3. **Môi trường**
   - Frontend `http://localhost:3000` (`next dev`), backend `http://localhost:4000/api/v1` (`nest --watch`), AI service `http://localhost:8000` chỉ cho 042 (TD-06).
   - Nhánh `tduong-dev`, commit lúc viết `b5b4156`. Không chạy `nest build` khi backend dev đang chạy (xoá `dist`, làm sập cổng 4000).
   - CSDL: PostgreSQL 18 trong container `postgres_db` (docker compose), múi giờ máy chủ UTC; đã chạy migration tới `1796176800000-reminder-schedule` (loại nhắc `TREATMENT`, `plant_logs.status_after` nhận `DISEASED`, điền `diseases.recheck_days` cho bệnh thật).
   - AI: e2e và Playwright dùng AI giả (e2e `overrideProvider`; Playwright chèn lượt chẩn đoán bằng SQL, không gọi AI); 042 dùng mô hình thật.
   - Ảnh: `LocalDiskStorage` (TD-01, sửa 21/11); e2e dùng kho tạm.
   - Job nhắc việc: trên backend dev bật, chạy mỗi `REMINDER_JOB_INTERVAL_MINUTES` phút (mặc định 1); e2e tắt bằng `REMINDER_JOB_ENABLED=false`. Chuông hỏi lại số chưa đọc mỗi 60 giây.
   - Playwright 1.65, Google Chrome (`channel: "chrome"`), 1 worker, project `desktop` 1440 × 900 và `mobile` 390 × 844. Evidence: `docs/my_plants/evidence/<TC_ID>_<ten_ngan>.png`, khổ mobile thêm hậu tố `_390`.
4. **Dữ liệu test**
   - Tài khoản (email `…@example.test`, tiền tố theo lần chạy, đăng ký qua API):
     - `{A}`, `{B}`: USER, `locale` `vi`.
     - `{AD}`: ADMIN (đăng ký rồi đặt `role = 'ADMIN'` bằng SQL, đăng nhập lại).
   - Loại cây (tạo riêng cho test, dọn sau khi chạy):
     - `CA`: tưới 2 ngày, bón 14 ngày.
     - `CB`: không có chu kỳ.
     - `CF`: chỉ bón 20 ngày.
     - `CH`: đang ẩn.
     - 039, 042 dùng loại "Cà chua" có sẵn.
   - Bệnh và nhãn mô hình:
     - `BM5`: `recheck_days` 5, mức nguy hại cao, có hướng xử lý.
     - `BN`: `recheck_days` NULL (dùng 7 ngày).
     - Mỗi bệnh một nhãn `DISEASE`; loại cây có nhãn `HEALTHY`.
     - Không dùng bệnh có `recheck_days` = 7 để kiểm lịch mặc định (trùng giá trị dự phòng).
   - Lượt chẩn đoán (chèn SQL hoặc tạo qua D1 với AI giả):
     - `DISEASE` (`BM5`, `BN`), `HEALTHY`, `UNCERTAIN`.
     - 1 lượt đã xoá mềm, 1 lượt `FAILED`.
     - Các cặp lượt cũ, lượt mới cách nhau vài giờ (044, 045, 086).
   - Cây:
     - Mỗi tình trạng một cây: `NOT_DIAGNOSED`, `HEALTHY`, `DISEASED`, `TREATING`, `RECOVERED`.
     - 1 cây không ảnh, không ngày trồng, không ghi chú.
     - 12 cây cho phân trang.
     - 1 cây tên 100 ký tự.
     - 1 cây của `{B}` (`PB`), 1 cây của `{AD}` (`PAD`).
   - Lịch nhắc:
     - Một lần đã đến hạn.
     - Lặp 2 ngày, trễ 7 ngày.
     - Một nhắc ngày mai, một nhắc đã tắt.
     - `RECHECK` của người dùng và lịch mặc định `SYSTEM` trên cùng cây.
     - Ghi chú 500 và 501 ký tự.
   - Thông báo: `{A}` có 25 thông báo (phân trang) và 120 chưa đọc (badge "99+"); `{B}` có 1 chưa đọc.
   - Ảnh:
     - JPG, PNG nhỏ.
     - JPG đúng 10 485 760 byte và 10 485 761 byte.
     - GIF, tệp chữ đổi đuôi `.jpg`, tệp 21 MB.
     - 042: ảnh lá cà chua bệnh và khoẻ trong bộ ảnh mẫu.
5. **Tiêu chí**
   - PASS khi 100% test case qua, không còn lỗi mức Chặn, và bộ unit, e2e hiện có của backend vẫn qua.
   - Dừng khi: bảng `migrations` chưa có `ReminderSchedule1796176800000` (kiểm bằng SQL chỉ đọc; không dùng `npm run schema:log` khi backend dev đang chạy vì lệnh này gọi `nest build`); backend, CSDL không lên; job nhắc việc không chạy (099).
   - Ca có `LỆCH-n` hoặc `MH-n` ở cột "Truy vết": chạy theo specs; nếu kết quả khác chỉ vì chỗ lệch đó thì ghi `BLOCKED` kèm mã lệch, chờ Dương chốt (sửa code hay sửa specs). Không sửa kết quả mong đợi cho khớp code.
   - Ca "Tay": ghi `BLOCKED` nếu không có `ai_service` thật (042) hoặc không chạy được trong khung giờ yêu cầu (059).
6. **Rủi ro**
   - Điểm chưa chốt:
     - `LỆCH-1`, `LỆCH-2` (ngày "hôm nay"), `MH-1` (lịch mặc định khi đã có "Kiểm tra lại cây" của người dùng).
     - Câu chữ ✎ mới (OQ-80, OQ-83) và câu lỗi mặc định (OQ-29) chưa duyệt hết.
     - Dữ liệu thật về chu kỳ tưới, bón và `recheck_days` chưa đủ (OQ-74): test dùng loại cây và bệnh tạo riêng.
   - Phụ thuộc thời gian thật:
     - 099 chờ job chạy (1 phút) và chuông hỏi lại (60 giây): cần `test.setTimeout` dài hơn mặc định 60 giây của `playwright.config.ts`.
     - Ca biên thời điểm (077, 083) dễ lệch vài giây giữa máy chạy test và backend: đặt mốc cách biên ít nhất 10 giây.
   - Giờ máy chủ CSDL là UTC: ca có ngày "hôm nay" (049, 059, 061, 063) cho kết quả khác nếu chạy từ 00:00 đến 06:59 giờ Việt Nam.
   - CSDL dev dùng chung: job của backend dev có thể gửi trước nhắc đến hạn của e2e, và thêm thông báo vào tài khoản test. Ca job dùng tài khoản riêng của lần chạy; chạy e2e khi đã tắt backend dev hoặc đặt mốc nhắc trong tương lai rồi gọi `run(mốc + 1 giây)`.
   - Refresh token xoay vòng, khoá đăng nhập sau 5 lần sai trong 15 phút: mỗi test Playwright tự đăng nhập, không dùng chung phiên, không thử sai mật khẩu bằng tài khoản test.
7. **Lịch:** W3, thứ tự ở `docs/web_test_plan.md` mục 3.
