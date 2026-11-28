"""AI service (TD-36): hợp đồng `technical_overview.md` mục 5, khớp `HttpAiClient` của backend.

- `POST /predict` (multipart: image, crop_code, top_k) → `{model_version, inference_ms, predictions}`
- `GET /labels` → mảng `class_code` của mọi cây đang bật (TD-19)
- `GET /health` → các mô hình đã nạp
Lỗi: 422 ảnh hỏng / loại cây không hỗ trợ / top_k sai; 413 ảnh quá lớn; 503 chưa nạp được mô hình.
"""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager
from typing import Annotated

import torch
from fastapi import FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.concurrency import run_in_threadpool

from .config import Settings, load_settings
from .preprocess import InvalidImageError
from .registry import ModelRegistry, UnknownCropError

logger = logging.getLogger("ai_service")


def create_app(registry: ModelRegistry | None = None, settings: Settings | None = None) -> FastAPI:
    settings = settings or load_settings()

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        if settings.torch_threads:
            torch.set_num_threads(settings.torch_threads)
        app.state.registry = registry or ModelRegistry.load(settings.model_dir, settings.crop_model_map)
        for m in app.state.registry.crops:
            logger.info("Đã nạp %s (%s, %d lớp, %s)", m.crop_code, m.folder, len(m.class_names), m.model_version)
        yield

    app = FastAPI(title="Plant disease AI service", version="1.0.0", lifespan=lifespan)

    def get_registry(request: Request) -> ModelRegistry:
        reg = getattr(request.app.state, "registry", None)
        if reg is None:
            raise HTTPException(status_code=503, detail="Mô hình chưa sẵn sàng")
        return reg

    @app.get("/health")
    def health(request: Request) -> dict:
        reg = get_registry(request)
        return {
            "status": "ok",
            "models": [
                {"crop_code": m.crop_code, "folder": m.folder, "model_version": m.model_version, "classes": len(m.class_names)}
                for m in reg.crops
            ],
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
        try:
            result = await run_in_threadpool(reg.predict, crop_code, data, top_k)
        except UnknownCropError:
            raise HTTPException(status_code=422, detail=f"Loại cây {crop_code} không được hỗ trợ") from None
        except InvalidImageError:
            raise HTTPException(status_code=422, detail="Ảnh hỏng hoặc sai định dạng") from None
        return {
            "model_version": result.model_version,
            "inference_ms": result.inference_ms,
            "predictions": [{"class_code": p.class_code, "probability": p.probability} for p in result.predictions],
        }

    return app


app = create_app()
