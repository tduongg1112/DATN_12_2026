# Nối mô hình AI thật và nạp dữ liệu thật

> Lập 26/11/2026, trước khi làm tiếp U2 `catalog` và `dashboard`. Người duyệt: Nguyễn Tùng Dương; phần đụng tới mô hình cần thêm nhóm AI (Phan Lê Huy, Nguyễn Chí Hiếu).
> **Trạng thái: đã triển khai 26/11.** Quyết định ở `docs/_shared/open_questions.md` OQ-66 → OQ-74, TD-36 → TD-39. Còn mở: **TD-39** (nhóm AI xác nhận kiến trúc), **OQ-74** (dữ liệu còn thiếu).
> Nguồn: `model/Path/*/model_card.json`, `model/Path/*/model_best.pt`, `model/Bao_cao_7_cay.docx`, `data/data_vie.xlsx` (từ 07/12 `model/Path/` và `data/` có trong git; `model/gate/` và `data/backup/` vẫn ngoài git).

## 1. Nhóm AI đã giao gì

7 mô hình PlantXMamba, **mỗi loại cây một mô hình**, cùng kiến trúc và cùng tiền xử lý. Mỗi thư mục có `model_best.pt` (1,9 MB, khoảng 470 nghìn tham số; chỉ chứa trọng số) và `model_card.json`.

| crop_code | Thư mục | Loại cây | Số lớp | Lớp khoẻ | Ảnh thật (báo cáo) |
|---|---|---|---|---|---|
| `RICE` | `Rice` | Lúa | 5 | **Không có** | 87,7% |
| `CORN` | `Maize` | Ngô | 4 | `Ngo___Healthy` | 75,2% |
| `TOMATO` | `Tomato` | Cà chua | 10 | `Ca_chua___Healthy` | 39,6% |
| `CHILI` | `Bell Pepper` | Ớt chuông | 2 | `Ot_chuong___Healthy` | 68,4% |
| `POTATO` | `Potato` | Khoai tây | 3 | `Potato___healthy` | 43,8% |
| `APPLE` | `Apple` | Táo | 4 | `Apple___healthy` | 69,0% |
| `GRAPE` | `Grape` | Nho | 4 | `Grape___healthy` | 78,9% |

Tổng **32 lớp: 26 bệnh, 6 khoẻ**. Model card: ảnh RGB, `Resize((224,224))` bilinear không giữ tỉ lệ, chuẩn hoá ImageNet; ngưỡng 0.9.

## 2. Quyết định (Dương chốt 26/11)

| Mã | Quyết định |
|---|---|
| OQ-66 | 7 loại cây, khớp đúng 7 mô hình |
| OQ-67 | `CHILI` là **Ớt chuông** (giữ mã) |
| OQ-68 | Ngưỡng 0.9 cho bản build; ngưỡng an toàn cuối cùng nhóm chốt sau |
| OQ-69 | `top_k` mặc định 3; cây ít hơn 3 lớp thì trả và hiện hết |
| OQ-70 | Không hiện cảnh báo theo lớp trên web |
| OQ-71 | Thêm nhóm tác nhân `OOMYCETE` (nấm noãn), `NEMATODE` (tuyến trùng) |
| OQ-72 | Công khai cả 26 bệnh |
| OQ-73 | Ảnh tải về, lưu qua StorageService (từ 16/12 không ghi nguồn, OQ-121) |
| TD-36 | AI service ở `code/ai_service/`, FastAPI + PyTorch CPU |
| TD-37 | Thêm `exceljs` 4.4.0; seed đọc thẳng `data/data_vie.xlsx` |
| TD-38 | Sao lưu rồi dựng lại CSDL dev, nạp dữ liệu thật |

## 3. Kiến trúc

```
frontend ──► backend :4000 (AI_MODE=http) ──POST /predict──► ai_service :8000 (FastAPI)
                                          ──GET /labels───►   ├─ đọc MODEL_DIR (= model/Path, trong git)
                                                              ├─ CROP_MODEL_MAP: crop_code → thư mục mô hình
                                                              └─ 7 mô hình PlantXMamba, nạp sẵn khi khởi động
```

- **AI service** (`ai_service/`, xem `ai_service/README.md`): hợp đồng `technical_overview.md` mục 5 giữ nguyên, nên `HttpAiClient` của backend không phải sửa. Nạp trọng số bằng `torch.load(weights_only=True)` (không chạy mã trong pickle) và `load_state_dict(strict=True)`. `model_version` = `pxm-<12 ký tự đầu sha256>`, trùng sheet Models của nhóm. Lỗi: 422, 413, 503.
- **Backend**: không đổi API. Đổi ngưỡng mặc định sang 0.9; AI giả (`MOCK_MODEL_LABELS`) trả đúng 32 mã thật; 7 loại cây ở seed gốc; migration `DiseasePathogenGroups1795737600000`.
- **Frontend**: thêm nhãn "Nấm noãn", "Tuyến trùng" cho nhóm tác nhân.

## 4. Nạp dữ liệu thật

```bash
cd backend
npm run seed                       # ADMIN + 7 loại cây
npm run data:images                # tải ảnh trong data_vie.xlsx về data/images/ (bỏ qua ảnh đã có)
npm run seed:real -- --publish     # nạp cây, bệnh, nhãn, ảnh; công khai bệnh đủ điều kiện
```

Ánh xạ `data_vie.xlsx` → CSDL:

| Sheet | Bảng | Ghi chú |
|---|---|---|
| Crop + References (entity Crop) | `crops` | Mã trong file (`Rice`, `OtChuong`…) đổi sang mã hệ thống bằng `References.source_code`. Chu kỳ tưới/bón lấy từ References. |
| Disease + References (entity Disease) | `diseases` | Dòng dữ liệu thứ *i* nối với `ModelMapping.disease_data_row = i`; tên phải khớp "Tên hiển thị". `summary` lấy từ References |
| ModelMapping | `model_labels` | 32 nhãn. `class_index`, `checkpoint_path` không lưu (AI service đọc thứ tự lớp từ model card) |
| DiseaseImage + References | `disease_images` | Chú thích của file (≤ 255 ký tự), không kèm nguồn ảnh (OQ-121) |
| Models, Kết quả model | — | Chỉ để đối chiếu, không nạp |
| ExtraDiseases | — | 5 bệnh nho ngoài mô hình, không nạp (theo hướng dẫn trong file) |

Quy tắc của `seed:real`: kiểm tra toàn bộ file trước, có lỗi thì liệt kê theo sheet / dòng / cột và không ghi gì; ghi trong một giao dịch; chạy lại được (ô trống giữ giá trị trong CSDL, trạng thái chỉ nâng lên Công khai, ảnh chỉ nạp khi chưa có); nhãn đang dùng không có trong file bị ngừng dùng.

## 5. Kết quả kiểm chứng (26/11)

| Kiểm tra | Kết quả |
|---|---|
| Backend `npm run lint`, `build`, `npm test` | 0 lỗi lint, build qua, 291/291 |
| Backend `npm run test:e2e` | 203/203 |
| Frontend `lint`, `typecheck`, `build` | Qua cả ba |
| `ai_service` pytest | 14 qua, 1 bỏ qua (golden test chờ nhóm AI); gồm kiểm tra ≥ 95% trên 162 ảnh PlantVillage |
| CSDL dev sau `seed:real` | 7 cây, 26 bệnh công khai, 32 nhãn, 25 ảnh bệnh + 7 ảnh cây; `schema:log` khớp; chạy lại lần 2 không đổi gì |
| Chẩn đoán đầu-cuối (backend `AI_MODE=http` → AI service) | 21/21 lượt `COMPLETED`, đúng `model_version` từng cây, 77–184 ms/ảnh. Log: `docs/diagnosis/evidence/api_logs_20261126_ai_service.txt` |

## 6. Còn lại

- **TD-39**: nhóm AI gửi xác suất của vài ảnh chạy bằng mã gốc → `ai_service/tests/test_golden.py` (hướng dẫn ở `ai_service/README.md`).
- **OQ-74**: ảnh `Rice_1` thay link JPG/PNG; `recheckDays`; bệnh nổi bật; chu kỳ tưới/bón cho lúa, ngô, nho; mô tả "Hướng dẫn chụp" (C6).
- Chưa thêm AI service vào docker-compose: để lúc chốt cách triển khai (TD-07).
- Đề xuất sửa tài liệu Dương giữ (luật cứng 9): `technical_overview.md` mục 2, 5, 9 và TD-04; `project_overview.md` (7 cây, Ớt chuông); `be-coding-rules.md` mục 3 (ngưỡng 0.9), mục 7 (danh sách nhãn của AI giả); `database-rules.md` mục 6 (7 cây, `seed:real`).

## 7. Rủi ro

- **Độ chính xác trên ảnh thật thấp** (gộp 58,8%, cà chua 39,6%, khoai tây 43,8%): với ngưỡng 0.9 nhiều lượt ra "Chưa xác định", và mô hình vẫn có thể sai mà tự tin (vd ảnh đốm vòng sớm cà chua bị đoán Septoria 0,99 trong log kiểm thử).
- Lúa với ngưỡng 0.9 thường ra "Chưa xác định"; lá lúa khoẻ vẫn bị gán bệnh.
- Kiến trúc dựng lại chưa được nhóm AI xác nhận (TD-39).

## 8. Tài liệu đã cập nhật

`docs/_shared/data_model.md`, `open_questions.md`, `real_data_needed.md`; `docs/catalog/specs_catalog.md` (BR-14), `api_catalog.md`, `database_design_catalog.md`; `docs/diagnosis/specs_diagnosis.md` (BR-09, OQ-06), `api_diagnosis.md`; `docs/disease_library/api_disease_library.md`; `docs/dashboard/api_dashboard.md`; `docs/README.md`; `backend/.env.example`; `ai_service/README.md`.

## 9. Dựng lại kiến trúc PlantXMamba (TD-39)

File `.pt` chỉ chứa `model_state`, `config`, `class_names`, không có mã. Cách dựng lại:

1. **Từ trọng số** (chắc chắn): `vgg_block` khớp `vgg16().features[:10]` (2 khối VGG, 2 max-pool: 224 → 56×56×128); `patch_embed.proj` là `Linear(3200, 16)` (= 128 × 5 × 5); 4 khối `mamba.N` gồm `backbone.layers.{0,1}` (tên tham số khớp thư viện mamba.py: `mixer.{in_proj, conv1d, x_proj, dt_proj, A_log, D, out_proj}`, `norm` RMSNorm) và `head.norm` (LayerNorm); cuối cùng `norm` và `classifier`.
2. **Từ bài báo** (preprint "PLANXMAMBA: A hybrid CNN – MAMBA model for plant disease recognition", Research Square rs-7362851): 121 mảnh 5×5 chiếu thành chuỗi (121, 16), **4 khối Mamba xếp nối tiếp**, rồi pooling 1D và lớp fully-connected.
3. **Thực nghiệm** cho các điểm còn lại: thử 32 biến thể (cách trải mảnh × residual giữa khối × vị trí `head.norm` × pooling trước/sau norm × trung bình/max) trên ảnh PlantVillage (ảnh lab, mô hình đạt 95–99,5% theo báo cáo):

| Biến thể | Ảnh đúng (162 ảnh, 27 lớp × 6) | Log-loss/ảnh |
|---|---|---|
| **V0**: `F.unfold`, không residual, `head.norm` sau backbone, trung bình rồi `norm` | **158 (97,5%)** | **0,094** |
| `head.norm` sau backbone, `norm` rồi trung bình | 158 | 0,102 |
| `head.norm` trước backbone (2 biến thể) | 158 | 0,116–0,129 |
| Có residual giữa các khối | 131–149 | — |
| Trải mảnh theo (hàng, cột, kênh) | ≤ 4 / 17 ảnh thử đầu | — |

V0 có log-loss thấp nhất, nên được dùng. Các biến thể khác cho xác suất lệch 0,24–0,92 so với V0, nên chỉ golden test mới xác nhận dứt điểm. Script thử nghiệm không lưu trong repo; kiểm tra tương đương nằm ở `ai_service/tests/test_models.py` (`SANITY_IMAGES_DIR`).

## Lịch sử

| Ngày | Nội dung | Người |
|---|---|---|
| 26/11/2026 | Tạo mới (kế hoạch) sau khi nhóm AI giao 7 mô hình | Claude |
| 26/11/2026 | Dương chốt OQ-66 → OQ-73, TD-36 → TD-38; triển khai AI service, seed dữ liệu thật, dựng lại CSDL dev; viết lại tài liệu theo hiện trạng | Claude |
| 16/12/2026 | OQ-121: bỏ nguồn ảnh khỏi dữ liệu nạp và CSDL | Claude theo yêu cầu của Dương |
