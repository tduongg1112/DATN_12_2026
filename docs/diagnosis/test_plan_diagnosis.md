# Test plan — Chẩn đoán bệnh qua hình ảnh (`diagnosis`)

> **Trạng thái:** DRAFT (W1, 04/12) · Đi cùng `test_case_diagnosis.md` (`TC-DIAG-001` → `077`) · Sinh từ `specs_diagnosis.md` (0.6, 02/12)

1. **Phạm vi**
   - Trong phạm vi:
     - US-01 → US-08, BR-01 → BR-28; Function List DIAG-01 → DIAG-06.
     - Endpoint D1 `POST /diagnoses`, D2 `GET /diagnoses/:id`. Phần gắn cây A1 `POST /diagnoses/:id/plant`, A2 `POST /diagnoses/:id/new-plant` (dùng chung với `my_plants`).
     - Màn S1 → S5 theo `design_system/screens/diagnosis.md`.
     - AI service: `POST /predict`, lớp lọc ảnh (BR-28), 7 mô hình.
   - Ngoài phạm vi:
     - DIAG-07 đánh giá kết quả: đã bỏ (OQ-14). DIAG-08 heatmap, DIAG-09 chẩn đoán ngoại tuyến: Could (OQ-18).
     - Phi chức năng 3 giây / 1 giây: specs mục 6 ghi "chưa chốt", nên không có ca. Thời gian tới S5 của ca 072 chỉ được ghi vào báo cáo.
     - Độ đúng của mô hình bệnh: specs không có tiêu chí. Ca 072 chỉ ghi lại kết quả. Đối chiếu số với nhóm AI qua golden test (TD-39).
     - Chữ tiếng Anh: thuộc `test_case_i18n.md`.
     - Danh sách lịch sử, nhắc việc, tình trạng cây: chỉ kiểm phần do chẩn đoán gây ra (BR-14, BR-25 → BR-27). Ca đầy đủ nằm ở `history` và `my_plants`.
     - "USER gọi route ADMIN": feature này không có route ADMIN. Đối chiếu nhãn mô hình M1, M2 thuộc `catalog`.
     - `MockAiClient` (`AI_MODE=mock`): công cụ để dev, không phải nghiệp vụ.
2. **Loại test**

   | Loại | Công cụ, lệnh | Ca |
   |---|---|---|
   | Unit backend | vitest, `cd backend && npm test` | 015, 023, 036; một phần của 002, 004, 005, 008 → 012, 016, 018, 019, 027 |
   | API e2e | vitest + supertest, `cd backend && npm run test:e2e`. File: `test/diagnosis.e2e-spec.ts`, `plants.e2e-spec.ts`, `reminders.e2e-spec.ts`. AI giả và kho ảnh tạm qua `overrideProvider`, chạy trên CSDL dev, dữ liệu mang tiền tố của lần chạy | 001 → 014, 016 → 022, 024 → 035 |
   | AI service | pytest, `cd ai_service && pytest`. `test_gate.py` cần trọng số lớp lọc; `test_models.py` cần `model/Path/`; hai ca độ đúng cần `SANITY_IMAGES_DIR`, `GATE_SAMPLES_DIR` | 037, 038, 039 |
   | UI | Playwright, `cd frontend && npx playwright test e2e/diagnosis`. Ca chỉ kiểm hiển thị dùng route giả; ca `UI + API` gọi backend thật | 040 → 071 |
   | Nghiệm thu AI thật | Playwright, file riêng `frontend/e2e/diagnosis/real-ai.spec.ts`, chạy riêng khi AI thật sẵn sàng | 072 → 075 |
   | Tay | Có lý do ở cột "Tiền điều kiện" | 076, 077 |

   - Theo cột "Kiểm bằng":
     - 26 ca đã có test tự động phủ đủ.
     - 8 ca đã có test nhưng cần viết thêm: 6 ca e2e (002, 011, 012, 014, 018, 031), 2 ca unit (015, 019).
     - 5 ca cần e2e mới hoàn toàn (006, 017, 021, 022, 029).
     - 32 ca Playwright với AI giả, 4 ca Playwright với AI thật, 2 ca tay.
   - Gom file Playwright ở `frontend/e2e/diagnosis/`:

     | File | Ca |
     |---|---|
     | `pick.spec.ts` | 040 → 046 |
     | `camera.spec.ts` | 047 → 049, cần cờ giả lập máy ảnh |
     | `edit-send.spec.ts` | 050 → 057 |
     | `result.spec.ts` | 058 → 067 |
     | `save-to-plant.spec.ts` | 068 → 071 |
     | `real-ai.spec.ts` | 072 → 075 |
     | `fixtures.ts` | F-DISEASE, F-HEALTHY, F-UNCERTAIN |

     Tên test bắt đầu bằng mã ca, ví dụ `test("TC-DIAG-052 · Bấm Tiếp tục khi chưa chọn loại cây", …)`.
   - Frontend chạy thêm `npm run lint && npm run typecheck && npm run build && npm run check:i18n`. `next build` chạy song song `next dev` được.
3. **Môi trường**
   - Frontend `http://localhost:3000` (`next dev` do Dương chạy). Backend `http://localhost:4000/api/v1` (`nest start --watch` do Dương chạy). AI service `http://localhost:8000`. **Không chạy `nest build`** hay script có build backend: lệnh này xoá `dist/` làm sập backend đang chạy.
   - Nhánh `tduong-dev`, commit lúc viết là `b5b4156`. Commit thật lúc chạy ghi vào test report.
   - CSDL: Docker `postgres_db` (docker compose, TD-06), đã chạy migration và `seed:real` (7 loại cây, 32 nhãn).
   - AI cho test tự động: e2e dùng `FakeAiClient`, ngưỡng `AI_CONFIDENCE_THRESHOLD=0.6`, `AI_TIMEOUT_MS` mặc định 15000, `AI_TOP_K` 3. Playwright dùng route giả cho D1, D2 khi ca chỉ kiểm hiển thị.
   - AI thật cho nghiệm thu:
     - `ai_service` :8000 với 7 mô hình PlantXMamba (`model/Path/`).
     - Phiên bản lúc viết (04/12, `GET :8000/health`):

       | Cây | `model_version` |
       |---|---|
       | RICE | `pxm-fa65da5a2a14` |
       | CORN | `pxm-a7bdb408a659` |
       | TOMATO | `pxm-bd5a12422b2e` |
       | CHILI | `pxm-ba11ed29d757` |
       | POTATO | `pxm-3c7cd86d7170` |
       | APPLE | `pxm-00d79211bfa3` |
       | GRAPE | `pxm-19aade779f45` |

     - Lớp lọc `clip-vit-b-32-ac4f8c4b88af`, ngưỡng 0.5, cần `model/gate/open_clip_model.safetensors`.
     - Backend chạy `AI_MODE=http`, ngưỡng 0.7 (OQ-68; 0.9 trước 10/12).
     - Không đọc `.env`: hỏi Dương cấu hình đang chạy.
   - Playwright (`frontend/playwright.config.ts`):
     - Hai project: `desktop` 1440 × 900 và `mobile` 390 × 844 (`isMobile`). Chạy trên Google Chrome đã cài (`channel: "chrome"`), 1 worker, timeout 60 giây.
     - Mỗi test tự đăng nhập: refresh token xoay vòng nên không dùng chung trạng thái đăng nhập.
     - Đặt `timezoneId: "Asia/Ho_Chi_Minh"`.
     - Ca máy ảnh chạy Chrome với cờ `--use-fake-device-for-media-stream` và `--use-fake-ui-for-media-stream`. Từ chối quyền và không có máy ảnh giả lập bằng `addInitScript`.
4. **Dữ liệu test**
   - Tài khoản:
     - e2e tự tạo USER A, USER B và 2 ADMIN (`…@example.test`, tiền tố của lần chạy, xoá ở `afterAll`).
     - Playwright tạo tài khoản riêng cho mỗi lần chạy.
     - Không đưa mật khẩu, token vào evidence.
   - Danh mục:
     - `seed:real`: 7 loại cây, 32 nhãn.
     - e2e tự tạo: loại cây T (có `care_guide`), một loại cây ẩn, nhãn `pub`, `healthy`, `hidden`, bệnh có và không có `recheck_days`, một nhãn `is_active = false` (021).
   - Cây cho 068 → 071: "Cà chua ban công", "Lúa sân sau" của USER A; "Cây của B" của USER B.
   - Ảnh lá thật, có sẵn trong `data/images/diseases/` (thư mục ngoài git):

     | Loại cây | Ảnh |
     |---|---|
     | Lúa | `Rice_0.jpg` |
     | Ngô | `Maize_1.png` (PNG 1,4 MB) |
     | Cà chua | `Tomato_1.jpg` |
     | Ớt chuông | `OtChuong_0.jpg` |
     | Khoai tây | `Potato_0.jpg` |
     | Táo | `Apple_0.jpg` |
     | Nho | `Grape_1.jpg` |

     Không dùng `Grape_0.jpg` vì ảnh có hai lá.
   - Quả và thân của đúng loại cây, có sẵn cùng thư mục: `Apple_3.jpg` (quả táo), `Tomato_3.jpg` (quả cà chua), `Maize_3.jpg` (thân ngô).
   - Cần chuẩn bị trước W3 (hiện chưa có; `data/test_images/` đang rỗng):
     - `data/test_images/not_leaf/`: ít nhất 5 ảnh gồm người, con vật, đồ vật, giấy tờ, ảnh chụp màn hình. Ảnh tự chụp hoặc giấy phép mở. Ảnh COCO đã dùng ở `docs/image_gate_plan.md` không được commit.
     - `data/test_images/flower/`: ảnh hoa của ít nhất 1 loại cây trong 7 loại.
     - `data/test_images/bad_format/`:
       - Tệp đúng đuôi: GIF, WebP, HEIC, PDF.
       - Tệp giả đuôi: GIF đổi thành `.jpg`, WebP đổi thành `.png`, tệp chữ đổi thành `.jpg`.
     - Ảnh 10 MB: sinh ngay trong test (JPEG đệm tới đúng 10 485 760 byte và thêm 1 byte, như `jpgOfSize` của e2e), không lưu vào repo.
     - Ảnh 2000 × 1500 cho 051 (sinh bằng canvas trong test).
     - Ảnh golden `model/golden/`: nhóm AI giao (TD-39).
5. **Tiêu chí**
   - PASS khi 100% ca qua (tự động và tay) và không có lỗi mức Chặn: mất dữ liệu, lộ dữ liệu của người khác, hoặc ảnh hợp lệ không chẩn đoán được.
   - Ca dính `LỆCH-n` chưa chốt vẫn chạy theo specs. Fail thì ghi lỗi kèm mã LỆCH; không sửa kết quả mong đợi để test qua.
   - Ghi `BLOCKED` kèm lý do khi:
     - Phần golden của 039: chưa có `model/golden/` (TD-39).
     - 029: backend còn lưu ảnh cục bộ (LỆCH-6).
     - Phần ảnh hoa của 074: chưa có ảnh.
     - 076: Dương chưa cho dừng `ai_service`.
   - Dừng khi:
     - Nhóm H: `GET :8000/health` thiếu mô hình hoặc `gate` là `null`.
     - e2e hoặc Playwright để lại dữ liệu có tiền tố trên CSDL dev: dọn xong mới chạy tiếp.
6. **Rủi ro**
   - TD-39 (chờ nhóm AI): chưa có golden test, nên chưa chứng minh được xác suất của bản chạy trong `ai_service` khớp số của nhóm AI.
   - OQ-68: ngưỡng là giá trị tạm. Với 0.9 (tới 10/12), mô hình lúa chỉ kết luận 10,5% ảnh test, nên ca 072 với `Rice_0.jpg` nhiều khả năng ra "Chưa xác định". Từ 10/12 ngưỡng là 0.7: tỉ lệ kết luận ở ngưỡng mới chưa đo, cần chạy lại ca 072.
   - OQ-29, OQ-30 còn "Chờ Dương duyệt": câu [KHÔNG THẤY] và [MẠNG] có thể đổi.
   - TD-17 (nén ảnh ở trình duyệt) còn "Chờ Dương duyệt": "ảnh gốc" lưu lên máy chủ là ảnh đã nén. Ca 051 kiểm theo cách hiện tại.
   - LỆCH-1 → LỆCH-7 chưa chốt (bảng cuối `test_case_diagnosis.md`). Kết quả của 005, 017, 022, 029, 046, 058, 068, 074 phụ thuộc quyết định của Dương.
   - Lớp lọc ảnh (BR-28): specs không có tiêu chí tỉ lệ chặn đúng và danh sách loại ảnh "không phải lá" là danh sách mở. Ca 073, 074 chỉ kiểm trên bộ ảnh đã chuẩn bị.
   - Specs chưa đủ rõ để chốt kết quả mong đợi:
     - BR-10 có tính lỗi 422 không do lớp lọc hay không (LỆCH-1).
     - Làm tròn trước khi so ngưỡng (LỆCH-3).
     - Khi AI trả quá 3 dự đoán thì cắt hay báo lỗi (LỆCH-5).
     - BR-08 không có câu thông báo; code dùng câu OQ-30 chưa duyệt.
     - BR-10 "giữ ảnh để thử lại": giữ ở trình duyệt hay cả trên máy chủ. Ca 014 kiểm máy chủ, ca 054 kiểm trình duyệt.
     - BR-27: cây mới tạo từ lượt `UNCERTAIN` có tình trạng gì; code đặt `NOT_DIAGNOSED`.
     - BR-23 nói "nhãn hạng 1", code so loại cây của lượt (tương đương theo OQ-05).
     - Nút "Huỷ" ở S4 không có trong specs, chỉ có ở file screens. Lượt vẫn chạy tiếp ở máy chủ (api doc N4).
     - Specs mục 4 đọc `disease_images` nhưng không BR nào dùng.
   - Môi trường do Dương chạy:
     - Không `nest build`.
     - Muốn dừng `ai_service` (076) phải hỏi trước.
     - Playwright `UI + API` ghi dữ liệu thật lên CSDL dev: dùng tài khoản riêng, dọn sau khi chạy.
   - Máy ảnh: cờ giả lập của Chrome chỉ kiểm được luồng. Hộp thoại quyền thật và camera sau thật chỉ kiểm bằng tay (077).
7. **Lịch:** W3, thứ tự ở `docs/web_test_plan.md` mục 3.
