# AI service

Dịch vụ suy luận bệnh lá cây (TD-36). Mỗi loại cây một mô hình PlantXMamba của nhóm AI, chạy CPU.
Hợp đồng API theo `technical_overview.md` mục 5, khớp `HttpAiClient` của backend.

> **Lưu ý (TD-39):** nhóm AI chỉ giao trọng số. Kiến trúc trong `app/plantxmamba.py` do Claude dựng lại
> và kiểm chứng trên 162 ảnh PlantVillage (đúng 97,5%), **chưa** được nhóm AI xác nhận bằng ảnh vàng.
> Chi tiết: `docs/ai_real_data_plan.md` mục 9.

## Chạy

Cần Python 3.11 và thư mục mô hình `model/Path/` (ngoài git, mỗi cây có `model_best.pt` và `model_card.json`).

```bash
cd ai_service
python3 -m venv .venv
.venv/bin/pip install -r requirements-dev.txt
.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Backend gọi service này khi `backend/.env` có `AI_MODE=http` và `AI_SERVICE_URL=http://localhost:8000`.
Cấu hình của service: xem `.env.example` (`MODEL_DIR`, `CROP_MODEL_MAP`, `MAX_IMAGE_BYTES`, `TORCH_THREADS`).

## API

| Endpoint | Vào | Ra |
|---|---|---|
| `POST /predict` | multipart: `image` (JPG/PNG), `crop_code`, `top_k` (mặc định 3) | `{model_version, inference_ms, predictions: [{class_code, probability}]}`, giảm dần, tối đa `min(top_k, số lớp)` |
| `GET /labels` | — | Mảng 32 `class_code` của 7 cây |
| `GET /health` | — | Danh sách mô hình đã nạp, `model_version` từng cây |

Lỗi: `422` ảnh hỏng, loại cây không hỗ trợ, `top_k` < 1 · `413` ảnh quá `MAX_IMAGE_BYTES` · `503` chưa nạp xong mô hình.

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

## Test

```bash
.venv/bin/python -m pytest -q
```

- `tests/test_api.py`: hợp đồng API với mô hình giả, không cần `model/`.
- `tests/test_models.py`: nạp đủ 7 mô hình thật. Đặt `SANITY_IMAGES_DIR` (thư mục con theo tên thư mục mô hình, file `<class_index>_<n>.jpg`) để kiểm tra độ đúng ≥ 95% trên ảnh lab.
- `tests/test_golden.py`: so xác suất với số nhóm AI gửi (`model/golden/golden.json`), lệch tối đa 1e-3. Chưa có file thì bỏ qua.

## Cho nhóm AI: xác nhận kiến trúc

1. Chọn 3–5 ảnh mỗi cây, chạy bằng mã gốc của nhóm, lưu xác suất đầy đủ theo thứ tự `class_names`.
2. Đặt ảnh và `golden.json` vào `model/golden/`:
   ```json
   [{"crop_code": "CORN", "image": "corn_01.jpg", "probabilities": [0.91, 0.02, 0.01, 0.06]}]
   ```
3. Chạy `.venv/bin/python -m pytest tests/test_golden.py -q`. Muốn xem số của service:
   `.venv/bin/python scripts/predict_images.py CORN model/golden/corn_01.jpg`.
