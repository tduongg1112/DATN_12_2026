"""Đo lớp lọc ảnh (TD-43) trên các thư mục ảnh, để chọn hoặc kiểm tra lại `GATE_THRESHOLD`.

`--leaf`: thư mục ảnh lá cần cho qua. `--other`: thư mục ảnh cần chặn (không phải cây, hoa, quả…).
In số ảnh qua/chặn từng thư mục, ảnh lá điểm thấp nhất và ảnh khác điểm cao nhất.

    .venv/bin/python scripts/eval_gate.py --leaf anh/la --other anh/khac anh/hoa
"""

from __future__ import annotations

import argparse
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.config import load_settings  # noqa: E402
from app.gate import ClipLeafGate  # noqa: E402
from app.preprocess import InvalidImageError, decode_image  # noqa: E402

IMAGE_SUFFIXES = {".jpg", ".jpeg", ".png", ".webp"}


def score_dir(gate: ClipLeafGate, folder: Path) -> list[tuple[float, str]]:
    out = []
    for f in sorted(folder.iterdir()):
        if f.suffix.lower() not in IMAGE_SUFFIXES:
            continue
        try:
            out.append((gate.check(decode_image(f.read_bytes())).leaf_score, f.name))
        except InvalidImageError:
            print(f"  bỏ qua ảnh hỏng {f.name}")
    return out


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--leaf", nargs="*", default=[], type=Path)
    ap.add_argument("--other", nargs="*", default=[], type=Path)
    ap.add_argument("--threshold", type=float, help="mặc định GATE_THRESHOLD")
    args = ap.parse_args()
    settings = load_settings()
    threshold = args.threshold or settings.gate_threshold
    gate = ClipLeafGate.load(settings.gate_weights, threshold)
    print(f"{gate.version}, ngưỡng {threshold}")
    leaf_scores, other_scores, timings = [], [], []
    for kind, folders in (("lá", args.leaf), ("khác", args.other)):
        for folder in folders:
            started = time.perf_counter()
            scores = score_dir(gate, folder)
            if scores:
                timings.append((time.perf_counter() - started) * 1000 / len(scores))
            passed = sum(s >= threshold for s, _ in scores)
            good = passed if kind == "lá" else len(scores) - passed
            print(f"[{kind}] {folder}: {len(scores)} ảnh, qua {passed}, chặn {len(scores) - passed} → đúng {good}/{len(scores)}")
            (leaf_scores if kind == "lá" else other_scores).extend(scores)
    if leaf_scores:
        print("Ảnh lá điểm thấp nhất:", [(round(s, 3), n) for s, n in sorted(leaf_scores)[:5]])
    if other_scores:
        print("Ảnh khác điểm cao nhất:", [(round(s, 3), n) for s, n in sorted(other_scores)[-5:]])
    if timings:
        print(f"Trung bình {sum(timings) / len(timings):.0f} ms/ảnh (gồm giải mã ảnh)")


if __name__ == "__main__":
    main()
