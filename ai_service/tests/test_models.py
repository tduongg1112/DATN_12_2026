"""Nạp mô hình thật từ MODEL_DIR (mặc định ../model/Path, có trong git từ 07/12). Không có thì bỏ qua.

Kiểm tra độ đúng trên ảnh PlantVillage khi đặt SANITY_IMAGES_DIR: thư mục con theo tên thư mục
mô hình (Tomato, Bell Pepper…), file `<class_index>_<n>.jpg`. Ảnh lab là ảnh mô hình đã học nên
phải đúng ≥ 95% (báo cáo của nhóm AI: 95–99,5% trên ảnh lab). Đây là chốt chặn khi đổi kiến trúc.
"""

from __future__ import annotations

import io
import os
import re
from pathlib import Path

import pytest
from PIL import Image

from app.config import load_settings
from app.registry import ModelRegistry

SETTINGS = load_settings()
pytestmark = pytest.mark.skipif(not SETTINGS.model_dir.is_dir(), reason=f"Không có MODEL_DIR {SETTINGS.model_dir}")


@pytest.fixture(scope="module")
def registry() -> ModelRegistry:
    return ModelRegistry.load(SETTINGS.model_dir, SETTINGS.crop_model_map)


def test_nap_du_7_cay_va_32_nhan(registry: ModelRegistry) -> None:
    assert {m.crop_code for m in registry.crops} == {"RICE", "CORN", "TOMATO", "CHILI", "POTATO", "APPLE", "GRAPE"}
    assert len(registry.labels()) == 32
    assert len(set(registry.labels())) == 32
    for m in registry.crops:
        assert re.fullmatch(r"pxm-[0-9a-f]{12}", m.model_version)


def test_du_doan_tra_xac_suat_hop_le(registry: ModelRegistry) -> None:
    buf = io.BytesIO()
    Image.new("RGB", (256, 256), (60, 140, 50)).save(buf, format="JPEG")
    for m in registry.crops:
        res = registry.predict(m.crop_code, buf.getvalue(), top_k=3)
        probs = [p.probability for p in res.predictions]
        assert len(probs) == min(3, len(m.class_names))
        assert probs == sorted(probs, reverse=True)
        assert all(0.0 <= p <= 1.0 for p in probs)
        assert {p.class_code for p in res.predictions} <= set(m.class_names)


SANITY_DIR = os.environ.get("SANITY_IMAGES_DIR")


@pytest.mark.skipif(not SANITY_DIR, reason="Đặt SANITY_IMAGES_DIR để chạy kiểm tra trên ảnh PlantVillage")
def test_do_dung_tren_anh_lab_toi_thieu_95_phan_tram(registry: ModelRegistry) -> None:
    by_folder = {m.folder: m for m in registry.crops}
    total = correct = 0
    for folder_dir in sorted(Path(SANITY_DIR).iterdir()):
        crop = by_folder.get(folder_dir.name)
        if crop is None:
            continue
        for img in sorted(folder_dir.glob("*.jpg")):
            expected = crop.class_names[int(img.stem.split("_")[0])]
            res = registry.predict(crop.crop_code, img.read_bytes(), top_k=1)
            total += 1
            correct += res.predictions[0].class_code == expected
    assert total > 0
    assert correct / total >= 0.95, f"chỉ đúng {correct}/{total}"
