"""Cấu hình đọc từ biến môi trường (mẫu: `.env.example`)."""

from __future__ import annotations

import json
import os
from dataclasses import dataclass
from pathlib import Path

# crop_code của hệ thống → thư mục mô hình trong MODEL_DIR (OQ-66: 7 cây; OQ-67: CHILI là ớt chuông).
DEFAULT_CROP_MODEL_MAP: dict[str, str] = {
    "RICE": "Rice",
    "CORN": "Maize",
    "TOMATO": "Tomato",
    "CHILI": "Bell Pepper",
    "POTATO": "Potato",
    "APPLE": "Apple",
    "GRAPE": "Grape",
}


@dataclass(frozen=True)
class Settings:
    model_dir: Path
    crop_model_map: dict[str, str]
    max_image_bytes: int
    torch_threads: int | None
    # Lớp lọc ảnh (OQ-86, TD-43): bật thì ảnh không phải lá bị trả 422 trước khi vào mô hình bệnh.
    gate_enabled: bool
    gate_weights: Path
    gate_threshold: float


def _resolve(base: Path, raw: str) -> Path:
    path = Path(raw)
    return path if path.is_absolute() else (base / path).resolve()


def _parse_bool(name: str, raw: str) -> bool:
    value = raw.strip().lower()
    if value in ("true", "1", "yes"):
        return True
    if value in ("false", "0", "no"):
        return False
    raise ValueError(f"{name} phải là true hoặc false, nhận được {raw!r}")


def load_settings() -> Settings:
    base = Path(__file__).resolve().parent.parent
    raw_map = os.environ.get("CROP_MODEL_MAP", "").strip()
    crop_model_map = json.loads(raw_map) if raw_map else dict(DEFAULT_CROP_MODEL_MAP)
    threads = os.environ.get("TORCH_THREADS", "").strip()
    gate_threshold = float(os.environ.get("GATE_THRESHOLD", "").strip() or "0.5")
    if not 0.0 < gate_threshold < 1.0:
        raise ValueError(f"GATE_THRESHOLD phải nằm trong (0, 1), nhận được {gate_threshold}")
    return Settings(
        model_dir=_resolve(base, os.environ.get("MODEL_DIR", "../model/Path")),
        crop_model_map=crop_model_map,
        max_image_bytes=int(os.environ.get("MAX_IMAGE_BYTES", str(10 * 1024 * 1024))),
        torch_threads=int(threads) if threads else None,
        gate_enabled=_parse_bool("GATE_ENABLED", os.environ.get("GATE_ENABLED", "").strip() or "true"),
        gate_weights=_resolve(
            base, os.environ.get("GATE_WEIGHTS", "").strip() or "../model/gate/open_clip_model.safetensors"
        ),
        gate_threshold=gate_threshold,
    )
