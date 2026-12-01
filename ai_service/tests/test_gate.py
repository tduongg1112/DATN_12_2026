"""Lớp lọc ảnh CLIP thật (TD-43). Không có trọng số ở GATE_WEIGHTS thì bỏ qua
(tải bằng `scripts/fetch_gate_weights.py`).

Đặt GATE_SAMPLES_DIR (hai thư mục con `leaf/` và `other/`) để đo trên ảnh thật: ảnh lá phải qua và ảnh
khác phải bị chặn, mỗi nhóm đúng ≥ 95%. Bộ 185 ảnh đo ngày 01/12 đạt 100% (docs/image_gate_plan.md).
"""

from __future__ import annotations

import io
import os
import re
from pathlib import Path

import numpy as np
import pytest
from fastapi.testclient import TestClient
from PIL import Image, ImageDraw

from app.config import load_settings
from app.gate import ClipLeafGate
from app.main import create_app
from app.preprocess import decode_image
from tests.test_api import fake_registry, make_settings, post

SETTINGS = load_settings()
pytestmark = pytest.mark.skipif(
    not SETTINGS.gate_weights.is_file(), reason=f"Không có trọng số lớp lọc {SETTINGS.gate_weights}"
)


@pytest.fixture(scope="module")
def gate() -> ClipLeafGate:
    return ClipLeafGate.load(SETTINGS.gate_weights, SETTINGS.gate_threshold)


def synthetic_images() -> dict[str, Image.Image]:
    rng = np.random.default_rng(0)
    receipt = Image.new("RGB", (400, 300), "white")
    ImageDraw.Draw(receipt).text((20, 20), "Hoa don ban hang\nTong tien: 120.000 VND", fill="black")
    return {
        "nhiễu": Image.fromarray(rng.integers(0, 256, (224, 224, 3), dtype=np.uint8)),
        "ảnh trắng": Image.new("RGB", (224, 224), "white"),
        "ảnh một màu xanh lá": Image.new("RGB", (224, 224), (60, 140, 50)),
        "hoá đơn": receipt,
    }


def test_nap_trong_so_va_phien_ban(gate: ClipLeafGate) -> None:
    assert re.fullmatch(r"clip-vit-b-32-[0-9a-f]{12}", gate.version)
    assert gate.threshold == SETTINGS.gate_threshold


@pytest.mark.parametrize("name", list(synthetic_images()))
def test_chan_anh_khong_phai_la(gate: ClipLeafGate, name: str) -> None:
    verdict = gate.check(synthetic_images()[name])
    assert not verdict.is_leaf
    assert 0.0 <= verdict.leaf_score < 0.2


def test_predict_voi_lop_loc_that_tra_422_not_a_leaf(gate: ClipLeafGate) -> None:
    buf = io.BytesIO()
    synthetic_images()["hoá đơn"].save(buf, format="JPEG")
    with TestClient(create_app(registry=fake_registry(), settings=make_settings(), gate=gate)) as c:
        res = post(c, "TOMATO", buf.getvalue())
    assert res.status_code == 422
    assert res.json()["detail"]["code"] == "NOT_A_LEAF"


SAMPLES_DIR = os.environ.get("GATE_SAMPLES_DIR")


@pytest.mark.skipif(not SAMPLES_DIR, reason="Đặt GATE_SAMPLES_DIR (leaf/, other/) để đo trên ảnh thật")
@pytest.mark.parametrize(("folder", "want_leaf"), [("leaf", True), ("other", False)])
def test_do_dung_tren_anh_that_toi_thieu_95_phan_tram(gate: ClipLeafGate, folder: str, want_leaf: bool) -> None:
    files = sorted(
        f for f in (Path(SAMPLES_DIR) / folder).iterdir() if f.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}
    )
    assert files, f"Thư mục {folder}/ không có ảnh"
    wrong = [f.name for f in files if gate.check(decode_image(f.read_bytes())).is_leaf != want_leaf]
    assert len(wrong) <= 0.05 * len(files), f"{folder}: sai {len(wrong)}/{len(files)}: {wrong[:10]}"
