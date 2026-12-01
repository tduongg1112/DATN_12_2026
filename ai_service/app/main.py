"""AI service (TD-36): hợp đồng `technical_overview.md` mục 5, khớp `HttpAiClient` của backend.

- `POST /predict` (multipart: image, crop_code, top_k) → `{model_version, inference_ms, predictions}`
- `GET /labels` → mảng `class_code` của mọi cây đang bật (TD-19)
- `GET /health` → các mô hình và lớp lọc ảnh đã nạp
Lỗi: 422 ảnh hỏng / loại cây không hỗ trợ / top_k sai / ảnh không phải lá (lớp lọc, OQ-86: `detail.code` =
`NOT_A_LEAF`); 413 ảnh quá lớn; 503 chưa nạp được mô hình.
"""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager
from typing import Annotated

import torch
from fastapi import FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.concurrency import run_in_threadpool

from .config import Settings, load_settings
from .gate import ClipLeafGate, GateResult, ImageGate
from .preprocess import InvalidImageError, decode_image
from .registry import ModelRegistry, PredictResult, UnknownCropError

logger = logging.getLogger("ai_service")


class NotALeafError(Exception):
    """Lớp lọc chặn ảnh (OQ-86): không chạy mô hình bệnh."""

    def __init__(self, verdict: GateResult) -> None:
        super().__init__(f"leaf_score={verdict.leaf_score}")
        self.verdict = verdict


def create_app(
    registry: ModelRegistry | None = None,
    settings: Settings | None = None,
    gate: ImageGate | None = None,
) -> FastAPI:
    """`gate`: lớp lọc dùng thay bản thật (test). Không truyền thì nạp CLIP khi `GATE_ENABLED`."""
    settings = settings or load_settings()

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        if settings.torch_threads:
            torch.set_num_threads(settings.torch_threads)
        app.state.registry = registry or ModelRegistry.load(settings.model_dir, settings.crop_model_map)
        for m in app.state.registry.crops:
            logger.info("Đã nạp %s (%s, %d lớp, %s)", m.crop_code, m.folder, len(m.class_names), m.model_version)
        if gate is not None:
            app.state.gate = gate
        elif settings.gate_enabled:
            app.state.gate = ClipLeafGate.load(settings.gate_weights, settings.gate_threshold)
        else:
            app.state.gate = None
        if app.state.gate is None:
            logger.warning("Lớp lọc ảnh đang tắt (GATE_ENABLED=false): ảnh không phải lá vẫn ra kết quả bệnh")
        else:
            logger.info("Đã nạp lớp lọc ảnh %s, ngưỡng %s", app.state.gate.version, app.state.gate.threshold)
        yield

    app = FastAPI(title="Plant disease AI service", version="1.0.0", lifespan=lifespan)

    def get_registry(request: Request) -> ModelRegistry:
        reg = getattr(request.app.state, "registry", None)
        if reg is None:
            raise HTTPException(status_code=503, detail="Mô hình chưa sẵn sàng")
        return reg

    def get_gate(request: Request) -> ImageGate | None:
        return getattr(request.app.state, "gate", None)

    @app.get("/health")
    def health(request: Request) -> dict:
        reg = get_registry(request)
        gate_ = get_gate(request)
        return {
            "status": "ok",
            "models": [
                {"crop_code": m.crop_code, "folder": m.folder, "model_version": m.model_version, "classes": len(m.class_names)}
                for m in reg.crops
            ],
            "gate": None if gate_ is None else {"version": gate_.version, "threshold": gate_.threshold},
        }

    @app.get("/labels")
    def labels(request: Request) -> list[str]:
        return get_registry(request).labels()

    @app.post("/predict")
    async def predict(
        request: Request,
        image: Annotated[UploadFile, File()],
        crop_code: Annotated[str, Form()],
        top_k: Annotated[int, Form()] = 3,
    ) -> dict:
        reg = get_registry(request)
        if top_k < 1:
            raise HTTPException(status_code=422, detail="top_k phải ≥ 1")
        data = await image.read(settings.max_image_bytes + 1)
        if len(data) > settings.max_image_bytes:
            raise HTTPException(status_code=413, detail="Ảnh vượt dung lượng cho phép")
        if not data:
            raise HTTPException(status_code=422, detail="Thiếu dữ liệu ảnh")
        gate_ = get_gate(request)

        def run() -> PredictResult:
            reg.get(crop_code)  # loại cây sai thì báo trước, không cần giải mã ảnh
            img = decode_image(data)
            if gate_ is not None:
                verdict = gate_.check(img)
                if not verdict.is_leaf:
                    raise NotALeafError(verdict)
            return reg.predict_image(crop_code, img, top_k)

        try:
            result = await run_in_threadpool(run)
        except UnknownCropError:
            raise HTTPException(status_code=422, detail=f"Loại cây {crop_code} không được hỗ trợ") from None
        except InvalidImageError:
            raise HTTPException(status_code=422, detail="Ảnh hỏng hoặc sai định dạng") from None
        except NotALeafError as exc:
            logger.info("Lớp lọc chặn ảnh (%s, leaf_score=%s)", crop_code, exc.verdict.leaf_score)
            raise HTTPException(
                status_code=422,
                detail={"code": "NOT_A_LEAF", "message": "Ảnh không phải lá cây", "leaf_score": exc.verdict.leaf_score},
            ) from None
        return {
            "model_version": result.model_version,
            "inference_ms": result.inference_ms,
            "predictions": [{"class_code": p.class_code, "probability": p.probability} for p in result.predictions],
        }

    return app


app = create_app()
