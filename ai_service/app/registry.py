"""Nạp mỗi loại cây một mô hình từ MODEL_DIR khi khởi động (TD-36)."""

from __future__ import annotations

import hashlib
import json
import time
from dataclasses import dataclass
from pathlib import Path

import torch
from PIL import Image

from .plantxmamba import PlantXMamba
from .preprocess import decode_image, to_tensor


class ModelLoadError(RuntimeError):
    pass


class UnknownCropError(KeyError):
    pass


@dataclass(frozen=True)
class Prediction:
    class_code: str
    probability: float


@dataclass(frozen=True)
class PredictResult:
    model_version: str
    inference_ms: float
    predictions: list[Prediction]


@dataclass
class CropModel:
    crop_code: str
    folder: str
    model_version: str
    class_names: list[str]
    input_cfg: dict
    model: torch.nn.Module

    @torch.inference_mode()
    def predict_tensor(self, x: torch.Tensor) -> torch.Tensor:
        return torch.softmax(self.model(x), dim=-1)


def model_version_of(checkpoint: Path) -> str:
    """`pxm-<12 ký tự đầu sha256>` của file trọng số, trùng cột `model_version` trong sheet Models
    của `data_vie.xlsx`; ≤ 50 ký tự (`diagnoses.model_version`)."""
    digest = hashlib.sha256(checkpoint.read_bytes()).hexdigest()
    return f"pxm-{digest[:12]}"


def load_crop_model(crop_code: str, folder_dir: Path) -> CropModel:
    card_path = folder_dir / "model_card.json"
    ckpt_path = folder_dir / "model_best.pt"
    if not card_path.is_file() or not ckpt_path.is_file():
        raise ModelLoadError(f"{crop_code}: thiếu model_card.json hoặc model_best.pt trong {folder_dir}")
    card = json.loads(card_path.read_text(encoding="utf-8"))
    # weights_only=True: chỉ nạp tensor và kiểu cơ bản, không chạy mã trong file pickle.
    ckpt = torch.load(ckpt_path, map_location="cpu", weights_only=True)
    class_names = list(card["class_names"])
    if ckpt.get("class_names") != class_names:
        raise ModelLoadError(f"{crop_code}: class_names trong checkpoint khác model_card.json")
    model = PlantXMamba(card["kien_truc"], num_classes=len(class_names))
    try:
        model.load_state_dict(ckpt["model_state"], strict=True)
    except RuntimeError as exc:
        raise ModelLoadError(f"{crop_code}: trọng số không khớp kiến trúc: {exc}") from exc
    model.eval()
    return CropModel(
        crop_code=crop_code,
        folder=folder_dir.name,
        model_version=model_version_of(ckpt_path),
        class_names=class_names,
        input_cfg=card["input"],
        model=model,
    )


class ModelRegistry:
    def __init__(self, models: dict[str, CropModel]) -> None:
        self._models = models

    @classmethod
    def load(cls, model_dir: Path, crop_model_map: dict[str, str]) -> "ModelRegistry":
        if not model_dir.is_dir():
            raise ModelLoadError(f"Không thấy MODEL_DIR: {model_dir}")
        return cls({code: load_crop_model(code, model_dir / folder) for code, folder in crop_model_map.items()})

    @property
    def crops(self) -> list[CropModel]:
        return list(self._models.values())

    def labels(self) -> list[str]:
        return [name for m in self._models.values() for name in m.class_names]

    def get(self, crop_code: str) -> CropModel:
        try:
            return self._models[crop_code]
        except KeyError as exc:
            raise UnknownCropError(crop_code) from exc

    def predict(self, crop_code: str, image: bytes, top_k: int) -> PredictResult:
        """Softmax trên mọi lớp của cây đó, trả `min(top_k, số lớp)` dự đoán giảm dần (OQ-69)."""
        crop = self.get(crop_code)
        started = time.perf_counter()
        return self._predict(crop, decode_image(image), top_k, started)

    def predict_image(self, crop_code: str, image: Image.Image, top_k: int) -> PredictResult:
        """Như `predict` với ảnh đã giải mã (`/predict` giải mã một lần cho cả lớp lọc và mô hình)."""
        crop = self.get(crop_code)
        return self._predict(crop, image, top_k, time.perf_counter())

    def _predict(self, crop: CropModel, image: Image.Image, top_k: int, started: float) -> PredictResult:
        x = to_tensor(image, crop.input_cfg)
        probs = crop.predict_tensor(x)[0]
        k = min(top_k, len(crop.class_names))
        values, indices = torch.topk(probs, k)
        elapsed_ms = (time.perf_counter() - started) * 1000
        return PredictResult(
            model_version=crop.model_version,
            inference_ms=round(elapsed_ms, 1),
            predictions=[
                Prediction(class_code=crop.class_names[i], probability=float(v))
                for v, i in zip(values.tolist(), indices.tolist())
            ],
        )
