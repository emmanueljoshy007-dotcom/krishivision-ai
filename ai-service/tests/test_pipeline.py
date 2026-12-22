"""
Automated tests for Phase 3 data preparation, image quality checks, and AI service safety rules.
Runs cleanly using only Python standard library + core requirements (no TensorFlow required).
"""

import json
import sys
import tempfile
import unittest
from io import BytesIO
from pathlib import Path

import numpy as np
from PIL import Image

AI_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(AI_ROOT))

from app.predictor import DiseasePredictor
from app.preprocessing import (
    assess_image_quality,
    load_and_validate_image,
    preprocess_for_efficientnet,
)
from fastapi import HTTPException
from ml.prepare_dataset import prepare_dataset


def make_textured_image(path: Path, seed: int, size=(200, 200)) -> None:
    rng = np.random.default_rng(seed)
    arr = rng.integers(40, 220, size=(size[1], size[0], 3), dtype=np.uint8)
    Image.fromarray(arr, mode="RGB").save(path, format="JPEG", quality=92)


def make_image_bytes(arr: np.ndarray, fmt: str = "JPEG") -> bytes:
    buf = BytesIO()
    Image.fromarray(arr, mode="RGB").save(buf, format=fmt)
    return buf.getvalue()


class Phase3PipelineTests(unittest.TestCase):
    def test_prepare_dataset_deduplicates_and_groups_without_leakage(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            raw = root / "raw"
            out = root / "processed"
            labels = root / "labels.json"

            cls_a = raw / "Banana___Healthy"
            cls_b = raw / "Banana___Sigatoka_Leaf_Spot"
            cls_a.mkdir(parents=True)
            cls_b.mkdir(parents=True)

            # Create 10 grouped images for class A (5 groups x 2 images) + 1 exact duplicate
            for g in range(5):
                for i in range(2):
                    make_textured_image(cls_a / f"farm{g}__img{i}.jpg", seed=100 + g * 10 + i)
            dup_bytes = (cls_a / "farm0__img0.jpg").read_bytes()
            (cls_a / "farm9__dup.jpg").write_bytes(dup_bytes)

            # Create 6 valid images + 1 too-small image for class B
            for i in range(6):
                make_textured_image(cls_b / f"plant{i}__img0.jpg", seed=300 + i)
            make_textured_image(cls_b / "tiny.jpg", seed=999, size=(64, 64))

            summary = prepare_dataset(raw_dir=raw, out_dir=out, labels_path=labels, seed=42)

            self.assertEqual(summary["duplicateCount"], 1)
            self.assertEqual(summary["rejectedCount"], 1)
            self.assertEqual(summary["totalValidUnique"], 16)
            self.assertEqual(json.loads(labels.read_text()), ["Banana___Healthy", "Banana___Sigatoka_Leaf_Spot"])

            # Verify total split images equal unique valid count
            total_out = sum(
                sum(counts.values()) for counts in summary["splitCounts"].values()
            )
            self.assertEqual(total_out, 16)
            # Ensure train/val/test are all populated
            self.assertGreater(summary["splitCounts"]["train"]["Banana___Healthy"], 0)
            self.assertGreater(summary["splitCounts"]["val"]["Banana___Healthy"], 0)
            self.assertGreater(summary["splitCounts"]["test"]["Banana___Healthy"], 0)

    def test_preprocessing_and_quality_checks(self):
        # Valid textured daylight image passes
        rng = np.random.default_rng(7)
        good_arr = rng.integers(50, 210, size=(256, 256, 3), dtype=np.uint8)
        pil_good = load_and_validate_image(make_image_bytes(good_arr), "image/jpeg", 10, 128)
        ok, msg = assess_image_quality(pil_good)
        self.assertTrue(ok, msg)

        batch = preprocess_for_efficientnet(pil_good)
        self.assertEqual(batch.shape, (1, 224, 224, 3))
        self.assertEqual(batch.dtype, np.float32)

        # Dark image rejected by quality check
        dark_arr = np.full((200, 200, 3), 10, dtype=np.uint8)
        pil_dark = Image.fromarray(dark_arr, mode="RGB")
        ok_dark, msg_dark = assess_image_quality(pil_dark)
        self.assertFalse(ok_dark)
        self.assertIn("dark", msg_dark.lower())

        # Flat/blurry image rejected by sharpness check
        flat_arr = np.full((200, 200, 3), 120, dtype=np.uint8)
        pil_flat = Image.fromarray(flat_arr, mode="RGB")
        ok_flat, msg_flat = assess_image_quality(pil_flat)
        self.assertFalse(ok_flat)
        self.assertIn("blurry", msg_flat.lower())

        # Invalid MIME type raises HTTP 400
        with self.assertRaises(HTTPException) as ctx:
            load_and_validate_image(b"not an image", "application/pdf", 10, 128)
        self.assertEqual(ctx.exception.status_code, 400)

    def test_predictor_is_honest_when_untrained(self):
        predictor = DiseasePredictor()
        rng = np.random.default_rng(1)
        batch = rng.uniform(0, 255, size=(1, 224, 224, 3)).astype(np.float32)
        res = predictor.predict(batch, selected_crop="Banana")
        self.assertEqual(res.status, "MODEL_NOT_TRAINED")
        self.assertTrue(res.isUncertain)
        self.assertEqual(res.severity, "Severity assessment unavailable")


if __name__ == "__main__":
    unittest.main()
