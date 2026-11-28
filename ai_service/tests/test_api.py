"""Hợp đồng API (technical_overview.md mục 5) với mô hình giả: không cần MODEL_DIR."""

from __future__ import annotations

import io
from pathlib import Path

import pytest
import torch
from fastapi.testclient import TestClient
from PIL import Image

from app.config import Settings
from app.main import create_app
from app.registry import CropModel, ModelRegistry

INPUT_CFG = {"size": [224, 224], "mean": [0.485, 0.456, 0.406], "std": [0.229, 0.224, 0.225]}


class FixedLogits(torch.nn.Module):
    def __init__(self, logits: list[float]) -> None:
        super().__init__()
        self.logits = torch.tensor([logits])

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.logits.expand(x.shape[0], -1)


def fake_registry() -> ModelRegistry:
    return ModelRegistry(
        {
            "TOMATO": CropModel(
                crop_code="TOMATO",
                folder="Tomato",
                model_version="pxm-test0000tomato",
                class_names=["T___a", "T___b", "T___Healthy", "T___d"],
                input_cfg=INPUT_CFG,
                model=FixedLogits([0.1, 3.0, 1.0, 2.0]),
            ),
            "CHILI": CropModel(
                crop_code="CHILI",
                folder="Bell Pepper",
                model_version="pxm-test00000chili",
                class_names=["P___spot", "P___Healthy"],
                input_cfg=INPUT_CFG,
                model=FixedLogits([0.0, 1.0]),
            ),
        }
    )


@pytest.fixture()
def client() -> TestClient:
    settings = Settings(model_dir=Path("."), crop_model_map={}, max_image_bytes=200_000, torch_threads=None)
    with TestClient(create_app(registry=fake_registry(), settings=settings)) as c:
        yield c


def jpeg(size: tuple[int, int] = (300, 300)) -> bytes:
    buf = io.BytesIO()
    Image.new("RGB", size, (40, 160, 60)).save(buf, format="JPEG")
    return buf.getvalue()


def post(client: TestClient, crop: str, data: bytes, top_k: str | None = "3"):
    form = {"crop_code": crop}
    if top_k is not None:
        form["top_k"] = top_k
    return client.post("/predict", data=form, files={"image": ("leaf.jpg", data, "image/jpeg")})


def test_predict_tra_top_k_giam_dan_dung_hop_dong(client: TestClient) -> None:
    res = post(client, "TOMATO", jpeg())
    assert res.status_code == 200
    body = res.json()
    assert set(body) == {"model_version", "inference_ms", "predictions"}
    assert body["model_version"] == "pxm-test0000tomato"
    assert body["inference_ms"] >= 0
    codes = [p["class_code"] for p in body["predictions"]]
    probs = [p["probability"] for p in body["predictions"]]
    assert codes == ["T___b", "T___d", "T___Healthy"]
    assert probs == sorted(probs, reverse=True)
    assert all(0 <= p <= 1 for p in probs)


def test_top_k_lon_hon_so_lop_thi_tra_het_so_lop(client: TestClient) -> None:
    # OQ-69: mặc định 3; ớt chuông chỉ có 2 lớp thì trả cả 2.
    res = post(client, "CHILI", jpeg(), top_k="3")
    assert res.status_code == 200
    preds = res.json()["predictions"]
    assert [p["class_code"] for p in preds] == ["P___Healthy", "P___spot"]
    assert sum(p["probability"] for p in preds) == pytest.approx(1.0, abs=1e-6)


def test_top_k_mac_dinh_la_3(client: TestClient) -> None:
    res = post(client, "TOMATO", jpeg(), top_k=None)
    assert len(res.json()["predictions"]) == 3


def test_png_va_anh_khong_vuong_van_nhan(client: TestClient) -> None:
    buf = io.BytesIO()
    Image.new("RGBA", (120, 80), (10, 200, 10, 255)).save(buf, format="PNG")
    assert post(client, "TOMATO", buf.getvalue()).status_code == 200


@pytest.mark.parametrize(
    ("crop", "data", "top_k", "status"),
    [
        ("RICE_X", jpeg(), "3", 422),  # loại cây không hỗ trợ
        ("TOMATO", b"not an image", "3", 422),  # ảnh hỏng
        ("TOMATO", jpeg(), "0", 422),  # top_k sai
        ("TOMATO", b"", "3", 422),  # thiếu ảnh
    ],
)
def test_loi_dau_vao_tra_422(client: TestClient, crop: str, data: bytes, top_k: str, status: int) -> None:
    assert post(client, crop, data, top_k).status_code == status


def test_anh_qua_lon_tra_413(client: TestClient) -> None:
    assert post(client, "TOMATO", b"\xff\xd8\xff" + b"0" * 300_000).status_code == 413


def test_labels_la_mang_class_code_cua_moi_cay(client: TestClient) -> None:
    res = client.get("/labels")
    assert res.status_code == 200
    assert res.json() == ["T___a", "T___b", "T___Healthy", "T___d", "P___spot", "P___Healthy"]


def test_health_liet_ke_mo_hinh(client: TestClient) -> None:
    body = client.get("/health").json()
    assert body["status"] == "ok"
    assert {m["crop_code"] for m in body["models"]} == {"TOMATO", "CHILI"}
