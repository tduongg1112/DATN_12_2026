"""Lớp lọc ảnh chạy trước mô hình bệnh (OQ-86, TD-43; số liệu ở `docs/image_gate_plan.md`).

7 mô hình PlantXMamba là bộ phân loại đóng: ảnh không phải lá vẫn ra tên bệnh với xác suất cao, nên ngưỡng
0.9 không chặn được. Lớp lọc dùng CLIP ViT-B-32 (LAION-2B) so ảnh với hai nhóm câu mô tả, không huấn luyện
thêm. P(lá) là tổng xác suất của nhóm câu "lá" trên mọi câu; P(lá) < ngưỡng thì chặn. Quả, thân, hoa cũng
bị chặn vì mô hình bệnh chỉ học ảnh lá (OQ-88): nhóm câu "khác" có quả, hoa, xương rồng.
"""

from __future__ import annotations

import hashlib
from abc import ABC, abstractmethod
from dataclasses import dataclass
from pathlib import Path

import torch
from PIL import Image

from .registry import ModelLoadError

# Câu mô tả đã đo trên 185 ảnh thử ngày 01/12 (docs/image_gate_plan.md mục 3.1). Đổi câu thì phải đo lại
# bằng scripts/eval_gate.py.
LEAF_PROMPTS: tuple[str, ...] = (
    "a close-up photo of a plant leaf",
    "a photo of a diseased leaf with spots",
    "a photo of a green leaf",
    "a photo of leaves of a crop plant",
    "a photo of a yellowing or dried leaf",
    "a photo of a leaf on a plain background",
)
OTHER_PROMPTS: tuple[str, ...] = (
    "a photo of a person",
    "a photo of a face",
    "a photo of an animal",
    "a photo of a bird",
    "a photo of a pet",
    "a photo of an object",
    "a photo of furniture",
    "a photo of a room",
    "a photo of a building",
    "a photo of a street",
    "a photo of a vehicle",
    "a photo of food",
    "a photo of a fruit",
    "a screenshot",
    "a document with text",
    "a drawing or illustration",
    "an abstract pattern",
    "a photo of a flower",
    "a photo of a landscape",
    "a photo of the sky",
    "a photo of sports equipment",
    "a musical instrument",
    "a blank image",
    "a photo of a cactus",
)

CLIP_ARCH = "ViT-B-32"


@dataclass(frozen=True)
class GateResult:
    is_leaf: bool
    #: P(lá) trong [0, 1], làm tròn 4 chữ số.
    leaf_score: float


class ImageGate(ABC):
    """Quyết định ảnh có được đưa vào mô hình bệnh không. Test thay bằng bản giả."""

    #: Mã phiên bản của lớp lọc, hiện ở `/health`.
    version: str
    threshold: float

    @abstractmethod
    def check(self, image: Image.Image) -> GateResult: ...


class ClipLeafGate(ImageGate):
    def __init__(self, model: torch.nn.Module, preprocess, text_features: torch.Tensor, logit_scale: float,
                 threshold: float, version: str) -> None:
        self._model = model
        self._preprocess = preprocess
        self._text = text_features
        self._scale = logit_scale
        self.threshold = threshold
        self.version = version

    @classmethod
    def load(cls, weights: Path, threshold: float) -> "ClipLeafGate":
        """Nạp trọng số từ file (không tải qua mạng) và tính sẵn embedding của các câu mô tả."""
        if not weights.is_file():
            raise ModelLoadError(
                f"Thiếu trọng số lớp lọc ảnh: {weights}. Chạy scripts/fetch_gate_weights.py "
                "hoặc đặt GATE_ENABLED=false."
            )
        import open_clip  # nạp muộn: test với lớp lọc giả không cần thư viện này

        try:
            model, _, preprocess = open_clip.create_model_and_transforms(CLIP_ARCH, pretrained=str(weights))
        except RuntimeError as exc:
            raise ModelLoadError(f"Không nạp được trọng số lớp lọc {weights}: {exc}") from exc
        model.eval()
        tokenizer = open_clip.get_tokenizer(CLIP_ARCH)
        with torch.inference_mode():
            text = model.encode_text(tokenizer(list(LEAF_PROMPTS + OTHER_PROMPTS)))
            text = text / text.norm(dim=-1, keepdim=True)
            scale = float(model.logit_scale.exp())
        digest = hashlib.sha256(weights.read_bytes()).hexdigest()
        return cls(model, preprocess, text, scale, threshold, f"clip-{CLIP_ARCH.lower()}-{digest[:12]}")

    @torch.inference_mode()
    def check(self, image: Image.Image) -> GateResult:
        x = self._preprocess(image).unsqueeze(0)
        feat = self._model.encode_image(x)
        feat = feat / feat.norm(dim=-1, keepdim=True)
        probs = torch.softmax(self._scale * feat @ self._text.T, dim=-1)[0]
        score = float(probs[: len(LEAF_PROMPTS)].sum())
        return GateResult(is_leaf=score >= self.threshold, leaf_score=round(score, 4))
