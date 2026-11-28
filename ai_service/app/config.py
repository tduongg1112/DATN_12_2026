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


def load_settings() -> Settings:
    base = Path(__file__).resolve().parent.parent
    model_dir = Path(os.environ.get("MODEL_DIR", "../model/Path"))
    if not model_dir.is_absolute():
        model_dir = (base / model_dir).resolve()
    raw_map = os.environ.get("CROP_MODEL_MAP", "").strip()
    crop_model_map = json.loads(raw_map) if raw_map else dict(DEFAULT_CROP_MODEL_MAP)
    threads = os.environ.get("TORCH_THREADS", "").strip()
    return Settings(
        model_dir=model_dir,
        crop_model_map=crop_model_map,
        max_image_bytes=int(os.environ.get("MAX_IMAGE_BYTES", str(10 * 1024 * 1024))),
        torch_threads=int(threads) if threads else None,
    )
