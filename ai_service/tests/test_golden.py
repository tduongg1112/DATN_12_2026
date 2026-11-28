"""Golden test: so xác suất của service với số nhóm AI chạy trên máy họ (docs/ai_real_data_plan.md mục 5).

File GOLDEN_FILE (mặc định ../model/golden/golden.json, ngoài git), dạng:
[{"crop_code": "CORN", "image": "corn_rust_01.jpg", "probabilities": [0.91, 0.02, 0.01, 0.06]}, ...]
`image` tính từ thư mục chứa file json; `probabilities` theo đúng thứ tự `class_names` của model card.
Chưa có file thì bỏ qua. Đạt test này mới coi kiến trúc dựng lại (plantxmamba.py) là đã xác nhận.
"""

from __future__ import annotations

import json
import os
from pathlib import Path

import pytest
import torch

from app.config import load_settings
from app.preprocess import decode_image, to_tensor
from app.registry import ModelRegistry

GOLDEN = Path(os.environ.get("GOLDEN_FILE", Path(__file__).resolve().parents[2] / "model/golden/golden.json"))
SETTINGS = load_settings()

pytestmark = pytest.mark.skipif(not GOLDEN.is_file(), reason=f"Chưa có ảnh vàng của nhóm AI ({GOLDEN})")


def test_xac_suat_khop_so_cua_nhom_ai() -> None:
    registry = ModelRegistry.load(SETTINGS.model_dir, SETTINGS.crop_model_map)
    cases = json.loads(GOLDEN.read_text(encoding="utf-8"))
    assert cases
    worst = 0.0
    for case in cases:
        crop = registry.get(case["crop_code"])
        x = to_tensor(decode_image((GOLDEN.parent / case["image"]).read_bytes()), crop.input_cfg)
        got = crop.predict_tensor(x)[0]
        want = torch.tensor(case["probabilities"], dtype=got.dtype)
        worst = max(worst, float((got - want).abs().max()))
    # GPU (nhóm AI) và CPU (service) lệch số thực rất nhỏ; biến thể kiến trúc sai lệch ≥ 0,24.
    assert worst <= 1e-3, f"lệch tối đa {worst:.6f}"
