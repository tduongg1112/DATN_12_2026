# Test plan — Song ngữ (`i18n`)

> **Trạng thái:** REVIEWED (build-first 01/12, Dương duyệt cùng P0)

1. **Phạm vi**
   - Trong phạm vi: US-01 → US-06, BR-01 → BR-15 của `specs_i18n.md`; test case `TC-I18N-001` → `037`.
   - Hồi quy: toàn bộ test hiện có của 7 feature phải qua với ngôn ngữ mặc định `vi` (câu tiếng Việt không đổi, BR-08).
   - Ngoài phạm vi: chất lượng bản dịch (Dương duyệt bằng bảng đối chiếu ở P4, không phải test tự động); trang `/dev`; AI service.
2. **Loại test**
   - Unit (vitest): `resolveLocale`, helper chọn cột, câu lỗi đủ hai bản (031), mẫu thông báo (022, 023, 025), parser seed (030).
   - API e2e (vitest + supertest): 009 → 021, 024 → 029, gửi `Accept-Language` theo từng ca.
   - Frontend: `npm run check:i18n`, `npm run lint`, `npm run typecheck`, `npm run build` (vẫn đủ 27 route tĩnh).
   - UI: bằng tay theo testing-rules (390 và 1440) cho 001 → 008, 033, 034, 036, 037; 035 chạy trình duyệt tự động như R3 của đợt v2.1 (dữ liệu API giả lập, không thêm thư viện vào repo).
3. **Môi trường**
   - Frontend `http://localhost:3000`, backend `http://localhost:4000/api/v1`, CSDL docker compose (TD-06).
   - Nhánh `tduong-dev`. AI service: mock (`AI_MODE=mock`) cho test tự động; 025 ép mock trả mã lạ.
   - CSDL đã chạy migration `BilingualContent1796169600000` và `npm run seed:real -- --publish` với cả hai file Excel.
4. **Dữ liệu test**
   - Tài khoản: 1 USER `vi`, 1 USER `en`, 2 ADMIN (`vi`, `en`).
   - Danh mục: 7 cây, 26 bệnh từ `data_vie.xlsx` + `data_eng.xlsx`; một bệnh có `symptoms_en` NULL (012); một bệnh nháp không có bản tiếng Anh (027).
   - Một cây có nhắc `WATERING` đến hạn (022, 023); một thông báo cũ tạo khi `vi` (024).
5. **Tiêu chí**
   - PASS khi 100% test case qua, không lỗi mức Chặn, và bộ test hiện có của 7 feature vẫn qua.
   - Dừng khi: migration hỏng `schema:log`, hoặc có câu tiếng Việt của specs bị đổi.
   - Test case của P5 (026 → 029) ghi `BLOCKED` nếu P5 bị cắt (OQ-79).
6. **Rủi ro**
   - Câu tiếng Anh chưa duyệt (OQ-80): kiểm theo bản `en` trong code, ghi rõ trong report.
   - Test UI chưa có công cụ E2E chính thức (TD-10 hoãn).
7. **Lịch:** test đơn vị và e2e chạy cuối mỗi giai đoạn P2, P3, P5; UI và 035 chạy ở P6 (`docs/i18n_plan.md` mục 5).
