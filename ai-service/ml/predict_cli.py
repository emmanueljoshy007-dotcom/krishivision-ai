"""
KrishiVision AI — Standalone CLI Prediction Tool.

Uses the exact same preprocessing, image quality checks, and uncertainty-aware
DiseasePredictor used by the FastAPI service.

Usage:
    python ml/predict_cli.py path/to/leaf.jpg --crop Banana
"""

from __future__ import annotations

import argparse
import json
import mimetypes
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.config import settings
from app.predictor import DiseasePredictor
from app.preprocessing import (
    assess_image_quality,
    load_and_validate_image,
    preprocess_for_efficientnet,
)


def main() -> None:
    parser = argparse.ArgumentParser(description="Run KrishiVision AI prediction on a local image.")
    parser.add_argument("image_path", type=Path, help="Path to crop photograph (JPEG/PNG/WEBP)")
    parser.add_argument("--crop", type=str, default=None, help="Optional crop hint (Banana, Coconut, Black Pepper)")
    args = parser.parse_args()

    if not args.image_path.exists():
        raise SystemExit(f"Image not found: {args.image_path}")

    content_type, _ = mimetypes.guess_type(str(args.image_path))
    raw_bytes = args.image_path.read_bytes()
    pil_image = load_and_validate_image(
        raw_bytes=raw_bytes,
        content_type=content_type or "image/jpeg",
        max_size_mb=settings.max_image_size_mb,
        min_dimension=settings.min_image_dimension,
    )

    quality_ok, quality_msg = assess_image_quality(pil_image)
    if not quality_ok:
        print(json.dumps({"status": "LOW_QUALITY", "isUncertain": True, "message": quality_msg}, indent=2))
        return

    predictor = DiseasePredictor()
    batch = preprocess_for_efficientnet(pil_image)
    result = predictor.predict(batch, selected_crop=args.crop)
    print(json.dumps(result.model_dump(), indent=2))


if __name__ == "__main__":
    main()
