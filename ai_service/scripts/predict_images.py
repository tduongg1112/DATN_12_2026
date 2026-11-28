"""In xác suất đầy đủ (theo thứ tự class_names) của service cho từng ảnh, cùng định dạng với
golden.json, để nhóm AI so với kết quả chạy bằng mã gốc của họ.

    .venv/bin/python scripts/predict_images.py CORN ảnh1.jpg ảnh2.jpg > ours.json
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.config import load_settings  # noqa: E402
from app.preprocess import decode_image, to_tensor  # noqa: E402
from app.registry import load_crop_model  # noqa: E402


def main() -> None:
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    crop_code, files = sys.argv[1], sys.argv[2:]
    settings = load_settings()
    crop = load_crop_model(crop_code, settings.model_dir / settings.crop_model_map[crop_code])
    out = []
    for f in files:
        x = to_tensor(decode_image(Path(f).read_bytes()), crop.input_cfg)
        probs = crop.predict_tensor(x)[0].tolist()
        out.append(
            {
                "crop_code": crop_code,
                "image": Path(f).name,
                "model_version": crop.model_version,
                "class_names": crop.class_names,
                "probabilities": probs,
            }
        )
    json.dump(out, sys.stdout, ensure_ascii=False, indent=2)
    print()


if __name__ == "__main__":
    main()
