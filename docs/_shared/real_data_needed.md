# Dữ liệu thật cần thay cho dữ liệu tạm

> **Mục đích (Dương yêu cầu 23/11):** liệt kê mọi chỗ hệ thống đang chạy bằng dữ liệu tạm, để nhóm thống nhất với nhóm AI rồi gửi lại giá trị thật. Khi đã build xong các feature, Claude thay theo bảng này.
> **Cách dùng:** điền cột "Giá trị thật" (hoặc gửi file theo mẫu ở mục 4), đổi "Trạng thái" thành `Đã có`. Mục nào chưa quyết thì để trống.
> **Cập nhật:** mỗi khi một feature thêm dữ liệu tạm mới, Claude thêm dòng vào đây cùng lượt code.

Người cung cấp: **AI** = nhóm AI (Phan Lê Huy, Nguyễn Chí Hiếu) · **Nhóm** = cả nhóm, nguồn nội dung theo OQ-19 (Cục BVTV hoặc trung tâm khuyến nông) · **D** = Dương.

## 1. Mô hình và AI service (nhóm AI)

| # | Dữ liệu | Hiện đang dùng (tạm) | Nơi trong hệ thống | Người cung cấp | Giá trị thật | Trạng thái |
|---|---|---|---|---|---|---|
| A1 | **Danh sách nhãn của mô hình**: mỗi lớp gồm `class_code`, loại cây, là lớp khoẻ hay lớp bệnh, bệnh tương ứng | 11 nhãn mẫu kiểu PlantVillage (2–3 nhãn mỗi loại cây); **mã của lúa là giả định** | Bảng `model_labels`; seed `backend/src/database/seeds/dev-sample-seed.ts` (`SAMPLE_LABELS`). Mỗi loại cây phải có **đúng một** nhãn khoẻ. AI giả trả danh sách "mô hình" cố định gồm 11 mã này và 3 mã chưa gán để thử màn "Nhãn mô hình" (`MOCK_MODEL_LABELS` trong `backend/src/modules/diagnosis/ai/mock-ai-client.ts`, TD-31) | AI | 32 lớp của 7 cây (26 bệnh, 6 khoẻ; lúa không có lớp khoẻ), sheet ModelMapping của `data/data_vie.xlsx`. Đã nạp vào `model_labels` 26/11 (`seed:real`) | Đã có |
| A2 | **Ngưỡng độ tin cậy**: dưới ngưỡng thì kết quả "Chưa xác định"; cũng dùng cho "Đang phổ biến" | `0.6` | `AI_CONFIDENCE_THRESHOLD` trong `backend/.env` (OQ-06, TD-26) | AI | `0.9` chung (model card), dùng cho bản build từ 26/11; **10/12 Dương đổi còn `0.7`** để bớt lượt "Chưa xác định" (OQ-68); ngưỡng cuối cùng nhóm chốt sau | Đã có, tạm cho bản build |
| A3 | Số dự đoán trả về (`top_k`) và thời gian chờ tối đa | `3`; `15000` ms (C4 UC02 10.1 ghi "define sau") | `AI_TOP_K`, `AI_TIMEOUT_MS` | AI | `top_k` = 3, cây ít hơn 3 lớp trả hết (OQ-69). Thời gian chờ giữ 15000 ms; suy luận thật trên CPU 77–184 ms | Đã có |
| A4 | **Mã loại cây gửi cho mô hình** (`crop_code`) | `RICE`, `CORN`, `TOMATO`, `CHILI`, `POTATO` | Cột `crops.code`; seed `base-seed.ts` | AI | Giữ mã hệ thống `RICE`, `CORN`, `TOMATO`, `CHILI` (ớt chuông), `POTATO`, `APPLE`, `GRAPE`; AI service ánh xạ sang thư mục mô hình (`ai_service/app/config.py`) | Đã có |
| A5 | Hợp đồng `POST /predict`: tên trường, dạng JSON trả về, mã lỗi | Theo `technical_overview.md` mục 5: gửi `image`, `crop_code`, `top_k`; nhận `model_version`, `inference_ms`, `predictions[{class_code, probability}]` giảm dần, `heatmap_url` tuỳ chọn; lỗi 400/422 ảnh hỏng, 503 quá tải | `backend/src/modules/diagnosis/ai/http-ai-client.ts` | AI | Hợp đồng giữ nguyên, AI service `ai_service/` cài đúng (TD-36). Lỗi: 422 ảnh hỏng/loại cây không hỗ trợ, 413 ảnh quá lớn, 503 chưa nạp mô hình | Đã có |
| A6 | Dạng JSON của `GET /labels` | Mảng chuỗi `class_code` | `http-ai-client.ts` (TD-19) | AI | Mảng chuỗi `class_code` (TD-19 đóng 26/11) | Đã có |
| A7 | Ảnh đầu vào mô hình chấp nhận | App gửi ảnh vuông JPEG, cạnh tối đa 1600 px, ≤ 10 MB; mô hình tự resize 224×224 | `frontend/lib/diagnosis/image-edit.ts`, `lib/device/image.ts` (TD-17) | AI | RGB, `Resize((224,224))` bilinear không giữ tỉ lệ, chuẩn hoá ImageNet (`ai_service/app/preprocess.py`) | Đã có |
| A8 | Địa chỉ và cách chạy AI service | Chưa có; backend dùng AI giả (`AI_MODE=mock`) | `AI_MODE`, `AI_SERVICE_URL` (TD-04) | AI | `code/ai_service/`, cổng 8000, chạy theo `ai_service/README.md`; backend đặt `AI_MODE=http` | Đã có |
| A9 | Chuỗi `model_version` | `mock-1` | Cột `diagnoses.model_version` (tối đa 50 ký tự) | AI | `pxm-<12 ký tự đầu sha256 của model_best.pt>`, vd `pxm-a7bdb408a659` (ngô), trùng sheet Models của nhóm | Đã có |
| A10 | **Mã nguồn kiến trúc** PlantXMamba (class + `forward`), thư viện Mamba và phiên bản `torch`/`torchvision`; **ảnh kiểm tra vàng** mỗi cây 3–5 ảnh kèm xác suất đầu ra | Chưa có: `model_best.pt` chỉ chứa trọng số và cấu hình | `ai_service/app/plantxmamba.py`, `ai_service/tests/` (`docs/ai_real_data_plan.md` mục 5) | Chưa có. Đang dùng kiến trúc Claude dựng lại (TD-39, đúng 97,5% trên 162 ảnh PlantVillage). Cần nhóm AI gửi xác suất của vài ảnh để chạy golden test | Chưa có, **chưa xác nhận kiến trúc** |

## 2. Danh mục bệnh và loại cây (cả nhóm)

Lần build này nhập bằng seed. **Từ 25/11 đã có màn quản trị** (`/admin/catalog`, feature `catalog`): ADMIN nhập và sửa trực tiếp bệnh, ảnh minh hoạ, loại cây, chu kỳ, hướng dẫn chăm sóc và gán mã lớp, nên nhóm có thể nhập dữ liệu thật mà không cần gửi file. Màn "Nhãn mô hình" (`/admin/catalog/labels`) cho biết mã lớp nào của mô hình chưa được gán.

| # | Dữ liệu | Hiện đang dùng (tạm) | Nơi trong hệ thống | Người cung cấp | Giá trị thật | Trạng thái |
|---|---|---|---|---|---|---|
| B1 | **Danh sách bệnh** của từng loại cây: tên thường gọi, tác nhân, nhóm tác nhân (nấm, vi khuẩn, virus, côn trùng/nhện hại, sinh lý), mức độ nguy hại (thấp, trung bình, cao) | 6 bệnh mẫu chép từ SQL 04 (mỗi loại cây 1, cà chua 2) | Bảng `diseases`; `dev-sample-seed.ts` (`SAMPLE_DISEASES`) | 26 bệnh (sheet Disease của `data/data_vie.xlsx`), nhóm tác nhân thêm `OOMYCETE`, `NEMATODE` (OQ-71). Đã nạp, công khai cả 26 (OQ-72) | Đã có |
| B2 | **Nội dung từng bệnh**: mô tả ngắn (≤ 500 ký tự), triệu chứng, nguyên nhân và điều kiện phát sinh, biện pháp phòng ngừa, biện pháp xử lý. Văn bản thuần, mỗi ý một dòng | Claude soạn mẫu (OQ-36), **không dùng cho demo** | `dev-sample-content.ts` (`SAMPLE_DISEASE_CONTENT`) | Có đủ mô tả ngắn (References), triệu chứng, nguyên nhân, phòng ngừa, xử lý cho 26 bệnh (`data/data_vie.xlsx`) | Đã có |
| B3 | Ảnh minh hoạ từng bệnh (JPG/PNG ≤ 10 MB, kèm chú thích, ảnh đầu tiên là ảnh bìa) | Chưa có ảnh nào; giao diện hiện ảnh thay thế | Bảng `disease_images` | 26/26 ảnh đã nạp (tải về, ghi credit, OQ-73). 10/12 Dương giao ảnh cho `Rice_1` (trước đó thiếu, link NCBI là GIF 100×125) và ảnh lá thay ảnh quả cho `Apple_3` (Ghẻ táo); hai ảnh này chưa có tác giả, giấy phép (OQ-119) | Đủ ảnh; thiếu nguồn 2 ảnh (OQ-119) |
| B4 | **Số ngày nên kiểm tra lại** sau khi phát hiện từng bệnh (lịch nhắc mặc định "Kiểm tra lại cây", BR-20) | **Từ 10/12: dãy số Dương giao, theo mức độ nguy hại** (cao 1–3 ngày, trung bình 2–4, thấp 5–7; bảng ở `docs/my_plants/database_design_my_plants.md` mục 4), đã ghi vào cột `recheckDays` của `data/data_vie.xlsx`, `data_eng.xlsx` và CSDL dev (`seed:real`). Bệnh không có số ngày lấy theo mức độ: cao 2, trung bình 3, thấp 5 (OQ-116). *01/12 → 10/12: Claude đề xuất 3 → 14 ngày theo tốc độ lây lan, bệnh trống dùng 7.* Bản mẫu cũ: `7` ngày cho 6 bệnh mẫu (OQ-52) | Cột `diseases.recheck_days`; `DEFAULT_RECHECK_DAYS_BY_SEVERITY` ở `reminder-rules.ts`; `dev-sample-content.ts` (`SAMPLE_RECHECK_DAYS`) | Nhóm xác nhận chuyên môn nếu cần | Đã có (Dương giao 10/12, OQ-116) |
| B5 | Bệnh nổi bật trên trang chủ | "Bệnh mốc sương" (cà chua) | Cột `diseases.is_featured` | Không bệnh nào đánh dấu `is_featured` | Chưa có (OQ-74) |
| B6 | **Gợi ý chăm sóc phòng bệnh** của từng loại cây (hiện ở kết quả "Cây khoẻ mạnh") | Claude soạn mẫu (OQ-41), **không dùng cho demo** | Cột `crops.care_guide`; `dev-sample-content.ts` (`SAMPLE_CROP_CARE_GUIDES`) | Có cho 7 cây (sheet Crop, `care_guide`, `data/data_vie.xlsx`) | Đã có |
| B7 | **Chu kỳ tưới, bón** (ngày) của từng loại cây (gợi ý nhắc tưới, bón) | **Từ 12/12 (OQ-120):** Claude chọn từ tài liệu khuyến nông, mốc mùa khô không mưa: tưới/bón Lúa 5/12, Ngô 5/15, Ớt chuông 3/28, Cà chua 3/14, Khoai tây 7/21, Táo 7/30, Nho 7/30; nguồn và cách chọn ở `docs/my_plants/care_interval_research.md` | Cột `crops.watering_interval_days`, `fertilizing_interval_days`; sheet References của `data_vie.xlsx`, `data_eng.xlsx`; migration `1797062400000-crop-care-intervals.ts` (để production có ngay khi deploy) | Nhóm AI hoặc người có chuyên môn xác nhận 7 cặp số | Trước 12/12: tưới 7 ngày cho ớt chuông, cà chua, táo, khoai tây; bón 14 ngày cho khoai tây; lúa, ngô, nho trống | Đã điền, chờ xác nhận (OQ-120) |
| B8 | Mô tả, ảnh của từng loại cây | Trống | Cột `crops.description`, `crops.image_url` | Có mô tả và ảnh cho 7 cây; credit ảnh ở dòng cuối mô tả (OQ-73) | Đã có |
| B9 | Ghi nguồn tham khảo cho nội dung bệnh | Chưa có chỗ lưu (DC-04 bỏ `source_refs`) | — (OQ-19 chưa chốt) | Có trong References (`content_sources`) nhưng CSDL chưa có cột lưu (DC-04) | Có trong file, chưa lưu |

## 3. Tham số đang đặt tạm (đổi được bằng cấu hình)

| # | Tham số | Giá trị hiện tại | Nơi | Người quyết | Giá trị thật | Trạng thái |
|---|---|---|---|---|---|---|
| C1 | "Đang phổ biến": số bệnh, số ngày | 3 bệnh, 30 ngày | `LIBRARY_TRENDING_LIMIT`, `LIBRARY_TRENDING_DAYS` (OQ-28, TD-24) | D | | Đã chốt cho bản build, đổi được |
| C2 | Nén ảnh trước khi gửi | Cạnh dài 1600 px, JPEG 0.85 | `frontend/lib/device/image.ts` (TD-17) | D + AI | | Chờ AI xác nhận cùng A7 |
| C3 | Tần suất job gửi nhắc | Mỗi 5 phút | `REMINDER_JOB_INTERVAL_MINUTES` (TD-28) | D | | Đã chốt cho bản build, đổi được |
| C5 | Nội dung thông báo nhắc việc, tiêu đề lịch nhắc | Claude soạn (OQ-51) | `docs/my_plants/template_my_plants.md`, `plants/reminder-rules.ts` | Nhóm | | Đã duyệt cho bản build, sửa được |
| C6 | Mô tả dưới 4 mục "Hướng dẫn chụp" ở màn chẩn đoán (FL DIAG-01: một lá, rõ nét, đủ sáng, nền đơn giản) | Claude soạn tạm 26/11 (U2 `diagnosis`), **không dùng cho demo** | `CAPTURE_GUIDE` trong `frontend/lib/diagnosis/text.ts`; `design_system/screens/diagnosis.md` S1 | Nhóm chưa gửi | Chưa có (OQ-74) |
| C7 | Lưu ý chăm sóc khi cây bệnh trong hộp "Gợi ý lịch nhắc" (OQ-120): câu chung "Tưới vào gốc, vào buổi sáng, tránh làm ướt lá. Không bón thừa phân đạm cho đến khi cây khỏi." | Claude soạn từ tài liệu khuyến nông (nguồn ở `care_interval_research.md` mục 3) | `frontend/lib/plants/text.ts` (`DISEASE_CARE`) | Nhóm | Lưu ý riêng từng bệnh (vd nhện đỏ: không để cây thiếu nước) nên ghi vào "Hướng xử lý" (`diseases.treatment`) của bệnh đó trong `data_vie.xlsx`, `data_eng.xlsx` | Câu chung đã dùng; lưu ý riêng chưa có |
| C4 | Tài khoản ADMIN đầu tiên | Lấy từ `.env` | `ADMIN_EMAIL`, `ADMIN_PASSWORD` | D | (không ghi vào file này) | Dùng khi deploy |

## 4. Mẫu gửi lại (Excel hoặc CSV)

> **Cập nhật 26/11 (tối):** nhóm đã gửi `data/data_vie.xlsx` theo cấu trúc riêng (11 sheet); `seed:real` đọc thẳng file này, khung `data/real_data_template.xlsx` bên dưới không còn dùng. Bổ sung dữ liệu: sửa `data_vie.xlsx` rồi chạy lại `npm run seed:real -- --publish` (ô trống giữ nguyên giá trị trong CSDL).
>
> Trước đó: khung để điền `data/real_data_template.xlsx` (ngoài git, lập từ model card). Khung đó thay cho các mẫu dưới đây: tên cột giữ nguyên, thêm `class_code` để nối bệnh với nhãn, thêm sheet `disease_images`, `capture_guide` (C6), `test_images`. Hướng dẫn ở `data/README.md`.

**Sheet `labels` (A1)** — một dòng một lớp của mô hình:

| class_code | crop_code | label_type | disease_name |
|---|---|---|---|
| Tomato___Late_blight | TOMATO | DISEASE | Bệnh mốc sương |
| Tomato___healthy | TOMATO | HEALTHY | |

**Sheet `diseases` (B1 → B5)** — một dòng một bệnh, `disease_name` trùng với sheet `labels`:

| crop_code | disease_name | pathogen | pathogen_group | severity | recheck_days | featured | summary | symptoms | causes | prevention | treatment |
|---|---|---|---|---|---|---|---|---|---|---|---|

`pathogen_group`: `FUNGUS` · `BACTERIA` · `VIRUS` · `PEST` · `PHYSIOLOGICAL`. `severity`: `LOW` · `MEDIUM` · `HIGH`. Các cột nội dung: mỗi ý xuống một dòng trong ô.

**Sheet `crops` (A4, B6 → B8)**:

| crop_code | name | watering_interval_days | fertilizing_interval_days | care_guide | description |
|---|---|---|---|---|---|

Ảnh (B3, B8): thư mục ảnh đặt tên theo `crop_code` và `disease_name`, kèm file chú thích.

## 5. Khi nhận được dữ liệu thật

1. Claude chuyển các sheet thành một seed dữ liệu thật mới (khác seed dev). Seed dev và nội dung Claude soạn chỉ còn dùng khi dev.
2. Đặt các giá trị cấu hình (A2, A3, A8) vào `backend/.env.example`. Dương tự sửa `backend/.env` (Claude không đọc, không sửa `.env`).
3. Chạy lại migration, seed, toàn bộ test. Kiểm tra mock AI bằng danh sách nhãn mới, rồi nghiệm thu với mô hình thật (`AI_MODE=http`) cùng nhóm AI.
4. Cập nhật `open_questions.md` (OQ-06, OQ-19, TD-04, TD-19) và bảng này.

## Lịch sử thay đổi

| Ngày | Nội dung | Người |
|---|---|---|
| 23/11/2026 | Tạo mới theo yêu cầu của Dương, sau `auth`, `disease_library`, `diagnosis`, `history` và tài liệu `my_plants` | Claude |
| 24/11/2026 | `my_plants` đợt 2: B4, B7 đã nạp mẫu vào CSDL dev; C3 đổi tên khoá; thêm C5 | Claude |
| 25/11/2026 | `catalog`: có màn quản trị để nhập dữ liệu thật (mục 2); A1 ghi danh sách nhãn của AI giả | Claude |
| 26/11/2026 | U2 `diagnosis` (giao diện v2): thêm C6, mô tả hướng dẫn chụp tạm | Claude |
| 26/11/2026 | Nhóm AI giao 7 mô hình: điền A1 → A9 theo model card, thêm A10 (mã nguồn, ảnh vàng); khung `data/real_data_template.xlsx`; kế hoạch `docs/ai_real_data_plan.md` | Claude |
| 26/11/2026 | Nạp dữ liệu thật từ `data/data_vie.xlsx` (7 cây, 26 bệnh, 32 nhãn, 32 ảnh) và nối AI service thật; cập nhật A1 → A10, B1 → B9, C6. Khung `real_data_template.xlsx` không còn dùng (nhóm dùng cấu trúc riêng của `data_vie.xlsx`) | Claude |
| 01/12/2026 | CR `my_plants` (OQ-84): B4 điền `recheck_days` đề xuất cho 26 bệnh, chờ nhóm xác nhận | Claude |
| 10/12/2026 | CR 10/12: A2 ngưỡng 0.7 (OQ-68); B3 đủ 26 ảnh (Rice_1 mới, Apple_3 thay), nguồn chờ OQ-119; B4 dãy `recheck_days` Dương giao, theo mức độ (OQ-116) | Claude |
| 12/12/2026 | OQ-120: B7 chu kỳ tưới, bón cho đủ 7 cây (Claude chọn từ tài liệu khuyến nông, chờ xác nhận); thêm C7 lưu ý chăm sóc khi cây bệnh | Claude |
