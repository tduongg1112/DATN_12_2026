"""Hợp đồng API (technical_overview.md mục 5) với mô hình giả và lớp lọc giả: không cần MODEL_DIR."""

from __future__ import annotations

import io
from pathlib import Path

import pytest
import torch
from fastapi.testclient import TestClient
from PIL import Image

from app.config import Settings
from app.gate import GateResult, ImageGate
from app.main import create_app
from app.registry import CropModel, ModelRegistry

INPUT_CFG = {"size": [224, 224], "mean": [0.485, 0.456, 0.406], "std": [0.229, 0.224, 0.225]}


class FixedLogits(torch.nn.Module):
    def __init__(self, logits: list[float]) -> None:
        super().__init__()
        self.logits = torch.tensor([logits])
        self.calls = 0

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        self.calls += 1
        return self.logits.expand(x.shape[0], -1)


class FakeGate(ImageGate):
    """Lớp lọc giả: trả kết quả cố định, ghi lại ảnh đã nhận."""

    version = "clip-test"
    threshold = 0.5

    def __init__(self, leaf_score: float = 0.97) -> None:
        self.leaf_score = leaf_score
        self.seen: list[Image.Image] = []

    def check(self, image: Image.Image) -> GateResult:
        self.seen.append(image)
        return GateResult(is_leaf=self.leaf_score >= self.threshold, leaf_score=self.leaf_score)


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


def make_settings(gate_enabled: bool = False) -> Settings:
    return Settings(
        model_dir=Path("."),
        crop_model_map={},
        max_image_bytes=200_000,
        torch_threads=None,
        gate_enabled=gate_enabled,
        gate_weights=Path("khong-co.safetensors"),
        gate_threshold=0.5,
    )


@pytest.fixture()
def client() -> TestClient:
    """Lớp lọc giả luôn cho qua: các test hợp đồng bên dưới đi qua đủ luồng có lớp lọc."""
    with TestClient(create_app(registry=fake_registry(), settings=make_settings(), gate=FakeGate())) as c:
        yield c


def client_with(gate: ImageGate | None, registry: ModelRegistry | None = None) -> TestClient:
    return TestClient(create_app(registry=registry or fake_registry(), settings=make_settings(), gate=gate))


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
    assert body["gate"] == {"version": "clip-test", "threshold": 0.5}


# ---- Lớp lọc ảnh (OQ-86, OQ-87, TD-43) ----


def test_lop_loc_chan_thi_tra_422_not_a_leaf_va_khong_chay_mo_hinh() -> None:
    registry = fake_registry()
    with client_with(FakeGate(leaf_score=0.12), registry) as c:
        res = post(c, "TOMATO", jpeg())
    assert res.status_code == 422
    assert res.json()["detail"] == {"code": "NOT_A_LEAF", "message": "Ảnh không phải lá cây", "leaf_score": 0.12}
    assert registry.get("TOMATO").model.calls == 0


def test_lop_loc_cho_qua_thi_chay_mo_hinh_voi_anh_da_giai_ma() -> None:
    gate = FakeGate(leaf_score=0.5)  # bằng ngưỡng thì cho qua
    registry = fake_registry()
    with client_with(gate, registry) as c:
        res = post(c, "TOMATO", jpeg((320, 240)))
    assert res.status_code == 200
    assert registry.get("TOMATO").model.calls == 1
    assert len(gate.seen) == 1
    assert gate.seen[0].mode == "RGB"
    assert gate.seen[0].size == (320, 240)


@pytest.mark.parametrize(
    ("crop", "data", "detail"),
    [
        ("RICE_X", jpeg(), "Loại cây RICE_X không được hỗ trợ"),
        ("TOMATO", b"not an image", "Ảnh hỏng hoặc sai định dạng"),
    ],
)
def test_loi_loai_cay_va_anh_hong_bao_truoc_lop_loc(crop: str, data: bytes, detail: str) -> None:
    gate = FakeGate(leaf_score=0.01)
    with client_with(gate) as c:
        res = post(c, crop, data)
    assert res.status_code == 422
    assert res.json()["detail"] == detail
    assert gate.seen == []


def test_tat_lop_loc_thi_van_chan_doan_nhu_truoc() -> None:
    with client_with(None) as c:
        assert post(c, "TOMATO", jpeg()).status_code == 200
        assert c.get("/health").json()["gate"] is None


def test_bat_lop_loc_ma_thieu_trong_so_thi_khong_khoi_dong() -> None:
    from app.registry import ModelLoadError

    app = create_app(registry=fake_registry(), settings=make_settings(gate_enabled=True))
    with pytest.raises(ModelLoadError, match="Thiếu trọng số lớp lọc"):
        with TestClient(app):
            pass
