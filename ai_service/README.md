# AI service

Dịch vụ suy luận bệnh lá cây (TD-36). Mỗi loại cây một mô hình PlantXMamba của nhóm AI, chạy CPU.
Trước mô hình có **lớp lọc ảnh** CLIP: ảnh không phải lá cây thì trả 422, không chẩn đoán (BR-28, TD-43).
Hợp đồng API theo `technical_overview.md` mục 5, khớp `HttpAiClient` của backend.

> **Lưu ý (TD-39):** nhóm AI chỉ giao trọng số. Kiến trúc trong `app/plantxmamba.py` do Claude dựng lại
> và kiểm chứng trên 162 ảnh PlantVillage (đúng 97,5%), **chưa** được nhóm AI xác nhận bằng ảnh vàng.
> Chi tiết: `docs/ai_real_data_plan.md` mục 9.

## Chạy

Cần Python 3.11, thư mục mô hình `model/Path/` (có trong git, mỗi cây có `model_best.pt` và `model_card.json`)
và trọng số lớp lọc `model/gate/open_clip_model.safetensors` (ngoài git, ~600 MB, tải một lần bằng script).

```bash
cd ai_service
python3 -m venv .venv
.venv/bin/pip install -r requirements-dev.txt
.venv/bin/python scripts/fetch_gate_weights.py   # tải trọng số lớp lọc, kiểm tra sha256; đã có thì bỏ qua
.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Thiếu trọng số lớp lọc mà `GATE_ENABLED` bật thì service không khởi động. Muốn chạy tạm không có lớp lọc thì đặt
`GATE_ENABLED=false` (ảnh không phải lá sẽ lại ra kết quả bệnh).

Backend gọi service này khi `backend/.env` có `AI_MODE=http` và `AI_SERVICE_URL=http://localhost:8000`.
Cấu hình của service: xem `.env.example` (`MODEL_DIR`, `CROP_MODEL_MAP`, `MAX_IMAGE_BYTES`, `TORCH_THREADS`,
`GATE_ENABLED`, `GATE_WEIGHTS`, `GATE_THRESHOLD`).

## API

| Endpoint | Vào | Ra |
|---|---|---|
| `POST /predict` | multipart: `image` (JPG/PNG), `crop_code`, `top_k` (mặc định 3) | `{model_version, inference_ms, predictions: [{class_code, probability}]}`, giảm dần, tối đa `min(top_k, số lớp)` |
| `GET /labels` | — | Mảng 32 `class_code` của 7 cây |
| `GET /health` | — | Danh sách mô hình đã nạp, `model_version` từng cây; `gate`: `{version, threshold}` của lớp lọc, `null` khi tắt |

Lỗi: `422` ảnh hỏng, loại cây không hỗ trợ, `top_k` < 1, ảnh không phải lá · `413` ảnh quá `MAX_IMAGE_BYTES` · `503` chưa nạp xong mô hình.
Ảnh bị lớp lọc chặn: `422 {"detail": {"code": "NOT_A_LEAF", "message": "Ảnh không phải lá cây", "leaf_score": 0.02}}`.
Thứ tự kiểm tra: `top_k`, dung lượng, loại cây, giải mã ảnh, lớp lọc, mô hình. `inference_ms` chỉ tính mô hình bệnh.

| crop_code | Thư mục | Lớp |
|---|---|---|
| `RICE` | `Rice` | 5 (không có lớp khoẻ) |
| `CORN` | `Maize` | 4 |
| `TOMATO` | `Tomato` | 10 |
| `CHILI` (ớt chuông) | `Bell Pepper` | 2 |
| `POTATO` | `Potato` | 3 |
| `APPLE` | `Apple` | 4 |
| `GRAPE` | `Grape` | 4 |

`model_version` = `pxm-` + 12 ký tự đầu SHA-256 của `model_best.pt`, trùng sheet Models trong `data/data_vie.xlsx`.
Tiền xử lý theo `model_card.json`: RGB, `Resize((224,224))` bilinear không giữ tỉ lệ, chuẩn hoá ImageNet.

## Lớp lọc ảnh (BR-28, TD-43)

Mô hình bệnh là bộ phân loại đóng: ảnh chim cánh cụt vẫn ra "Đốm vi khuẩn" 0.9988, và 63% lượt ảnh không phải cây
vượt ngưỡng 0.9 (`docs/image_gate_plan.md`). Lớp lọc dùng CLIP ViT-B-32 LAION-2B (`app/gate.py`) so ảnh với 6 câu
mô tả lá và 24 câu mô tả thứ khác (người, con vật, đồ vật, giấy tờ, quả, hoa…), không huấn luyện thêm.
P(lá) < `GATE_THRESHOLD` (mặc định 0.5) thì chặn. Quả, thân, hoa của đúng loại cây cũng bị chặn (OQ-88).
Lớp lọc chỉ trả lời "có phải lá không", không kiểm tra lá đúng loại cây đã chọn.

- Đo trên 185 ảnh (01/12): chặn 75/75 ảnh không phải lá, cho qua 110/110 ảnh lá (gồm 34 lá của cây khác).
  Ảnh lá điểm thấp nhất 0,88; ảnh khác điểm cao nhất 0,23.
- Khoảng 30 ms/ảnh trên CPU máy dev. RAM của service tăng khoảng 650 MB (1,1 GB so với 0,5 GB khi tắt).
- Trọng số nạp từ file, lúc chạy không gọi mạng. `version` = `clip-vit-b-32-` + 12 ký tự đầu sha256.
- Đổi câu mô tả hoặc ngưỡng thì đo lại bằng ảnh thật:
  `.venv/bin/python scripts/eval_gate.py --leaf <thư mục ảnh lá> --other <thư mục ảnh khác>`.

## Test

```bash
.venv/bin/python -m pytest -q
```

- `tests/test_api.py`: hợp đồng API với mô hình giả, không cần `model/`.
- `tests/test_models.py`: nạp đủ 7 mô hình thật. Đặt `SANITY_IMAGES_DIR` (thư mục con theo tên thư mục mô hình, file `<class_index>_<n>.jpg`) để kiểm tra độ đúng ≥ 95% trên ảnh lab.
- `tests/test_golden.py`: so xác suất với số nhóm AI gửi (`model/golden/golden.json`), lệch tối đa 1e-3. Chưa có file thì bỏ qua.
- `tests/test_api.py` cũng kiểm tra lớp lọc bằng bản giả: chặn thì 422 `NOT_A_LEAF` và không chạy mô hình; lỗi loại cây và ảnh hỏng báo trước lớp lọc.
- `tests/test_gate.py`: lớp lọc thật (bỏ qua khi chưa có trọng số), chặn ảnh nhiễu, ảnh trắng, ảnh một màu, hoá đơn.
  Đặt `GATE_SAMPLES_DIR` (thư mục con `leaf/`, `other/`) để kiểm tra mỗi nhóm đúng ≥ 95% trên ảnh thật.

## Cho nhóm AI: xác nhận kiến trúc

1. Chọn 3–5 ảnh mỗi cây, chạy bằng mã gốc của nhóm, lưu xác suất đầy đủ theo thứ tự `class_names`.
2. Đặt ảnh và `golden.json` vào `model/golden/`:
   ```json
   [{"crop_code": "CORN", "image": "corn_01.jpg", "probabilities": [0.91, 0.02, 0.01, 0.06]}]
   ```
3. Chạy `.venv/bin/python -m pytest tests/test_golden.py -q`. Muốn xem số của service:
   `.venv/bin/python scripts/predict_images.py CORN model/golden/corn_01.jpg`.
