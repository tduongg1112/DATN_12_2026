"""Tiền xử lý ảnh theo `model_card.json` → `input` (giống lúc huấn luyện của nhóm AI)."""

from __future__ import annotations

import io

import numpy as np
import torch
from PIL import Image, ImageOps, UnidentifiedImageError


class InvalidImageError(ValueError):
    """Ảnh hỏng hoặc không đọc được (AI service trả 422)."""


def decode_image(data: bytes) -> Image.Image:
    try:
        img = Image.open(io.BytesIO(data))
        img = ImageOps.exif_transpose(img)
        return img.convert("RGB")
    except (UnidentifiedImageError, OSError, ValueError, Image.DecompressionBombError) as exc:
        raise InvalidImageError(str(exc)) from exc


def to_tensor(img: Image.Image, input_cfg: dict) -> torch.Tensor:
    """`Resize((224,224))` bilinear không giữ tỉ lệ (như `torchvision.transforms.Resize` trên ảnh PIL),
    `ToTensor`, rồi chuẩn hoá theo mean/std của card."""
    height, width = input_cfg["size"]
    resized = img.resize((width, height), Image.BILINEAR)
    arr = np.asarray(resized, dtype=np.float32) / 255.0
    mean = np.asarray(input_cfg["mean"], dtype=np.float32)
    std = np.asarray(input_cfg["std"], dtype=np.float32)
    arr = (arr - mean) / std
    return torch.from_numpy(arr).permute(2, 0, 1).unsqueeze(0).contiguous()
