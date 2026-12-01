"""Tải trọng số CLIP của lớp lọc ảnh (TD-43) vào `GATE_WEIGHTS` (mặc định `../model/gate/`, ngoài git).

Ghim đúng commit trên Hugging Face và kiểm tra sha256, nên tải lại ở máy khác vẫn ra cùng một file.
Đã có file đúng thì không tải lại.

    .venv/bin/python scripts/fetch_gate_weights.py
"""

from __future__ import annotations

import hashlib
import shutil
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.config import load_settings  # noqa: E402

REPO_ID = "laion/CLIP-ViT-B-32-laion2B-s34B-b79K"
REVISION = "1a25a446712ba5ee05982a381eed697ef9b435cf"
FILENAME = "open_clip_model.safetensors"
SHA256 = "ac4f8c4b88af6d963118cbf40ad93176d092abbedfcb752601ae1866352656e6"


def sha256_of(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def main() -> None:
    dest = load_settings().gate_weights
    if dest.is_file() and sha256_of(dest) == SHA256:
        print(f"Đã có trọng số đúng: {dest}")
        return
    from huggingface_hub import hf_hub_download

    dest.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=dest.parent) as tmp:
        got = Path(hf_hub_download(REPO_ID, FILENAME, revision=REVISION, local_dir=tmp))
        digest = sha256_of(got)
        if digest != SHA256:
            sys.exit(f"Sai sha256: cần {SHA256}, nhận {digest}. Không ghi file.")
        shutil.move(str(got), dest)
    print(f"Đã tải {REPO_ID}@{REVISION[:7]} vào {dest}")


if __name__ == "__main__":
    main()
