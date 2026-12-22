"""
KrishiVision AI — Dataset Inspection & Leakage-Safe Preparation Pipeline.

Expected raw dataset layout:
    data/raw/
      Banana___Healthy/
        img1.jpg
      Banana___Sigatoka_Leaf_Spot/
        farm01_plant02__img1.jpg   (optional group prefix before '--' or '__')
      Coconut___Bud_Rot/
      Black_Pepper___Quick_Wilt/

Features:
  1. Scans actual class folders and image counts (never assumes classes).
  2. Rejects unreadable/corrupt files and tiny images (< min-size px).
  3. Deduplicates exact images via SHA-256 hash so identical photos NEVER leak across splits.
  4. Supports group-aware splitting (by farm/plant prefix) when filenames contain a delimiter.
  5. Writes deterministic train/val/test folders + dataset_report.json + labels.json.

Usage:
    python ml/prepare_dataset.py --inspect-only
    python ml/prepare_dataset.py --raw-dir data/raw --out-dir data/processed --seed 42
"""

from __future__ import annotations

import argparse
import hashlib
import json
import random
import shutil
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict, List, Tuple

from PIL import Image, UnidentifiedImageError

VALID_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def is_valid_image(path: Path, min_dim: int) -> Tuple[bool, str]:
    try:
        with Image.open(path) as img:
            img.verify()
        with Image.open(path) as img:
            w, h = img.size
            if w < min_dim or h < min_dim:
                return False, f"too_small({w}x{h})"
        return True, "ok"
    except (UnidentifiedImageError, OSError):
        return False, "corrupt"


def extract_group_id(path: Path, delimiter: str) -> str:
    """If filename matches '<group><delimiter><rest>', return '<group>'; else use stem."""
    stem = path.stem
    if delimiter and delimiter in stem:
        return stem.split(delimiter, 1)[0]
    return stem


def scan_raw_dataset(
    raw_dir: Path,
    min_dim: int = 128,
    group_delimiter: str = "__",
) -> Dict:
    if not raw_dir.exists():
        raise FileNotFoundError(f"Raw dataset directory not found: {raw_dir}")

    class_dirs = sorted([p for p in raw_dir.iterdir() if p.is_dir() and not p.name.startswith(".")])
    if not class_dirs:
        return {
            "rawDir": str(raw_dir),
            "classes": [],
            "totalValid": 0,
            "classRecords": {},
            "rejected": [],
            "duplicates": [],
            "warnings": [
                "No class folders found under data/raw/. See ml/DATASET_GUIDE.md for dataset instructions."
            ],
        }

    seen_hashes: Dict[str, str] = {}
    class_records: Dict[str, List[Dict]] = {}
    rejected: List[Dict] = []
    duplicates: List[Dict] = []
    warnings: List[str] = []

    for cdir in class_dirs:
        cls_name = cdir.name
        records: List[Dict] = []
        for path in sorted(cdir.rglob("*")):
            if not path.is_file() or path.suffix.lower() not in VALID_EXTENSIONS:
                continue
            ok, reason = is_valid_image(path, min_dim)
            if not ok:
                rejected.append({"path": str(path), "class": cls_name, "reason": reason})
                continue
            digest = sha256_file(path)
            if digest in seen_hashes:
                duplicates.append(
                    {"path": str(path), "class": cls_name, "duplicateOf": seen_hashes[digest]}
                )
                continue
            seen_hashes[digest] = str(path)
            records.append(
                {
                    "path": str(path),
                    "class": cls_name,
                    "hash": digest,
                    "group": extract_group_id(path, group_delimiter),
                }
            )

        class_records[cls_name] = records
        if len(records) < 30:
            warnings.append(
                f"Class '{cls_name}' has only {len(records)} unique valid images (<30). Collect more data before trusting metrics."
            )

    total_valid = sum(len(v) for v in class_records.values())
    if len(class_records) < 2:
        warnings.append("At least 2 distinct class folders are required to train a classifier.")

    return {
        "rawDir": str(raw_dir),
        "classes": list(class_records.keys()),
        "totalValid": total_valid,
        "classRecords": class_records,
        "rejected": rejected,
        "duplicates": duplicates,
        "warnings": warnings,
    }


def split_groups(
    records: List[Dict],
    train_ratio: float,
    val_ratio: float,
    rng: random.Random,
) -> Dict[str, List[Dict]]:
    """Leakage-safe group-based split so images sharing a group prefix stay in one split."""
    groups: Dict[str, List[Dict]] = defaultdict(list)
    for rec in records:
        groups[rec["group"]].append(rec)

    group_keys = sorted(groups.keys())
    rng.shuffle(group_keys)

    total = len(records)
    target_train = int(round(total * train_ratio))
    target_val = int(round(total * val_ratio))

    splits: Dict[str, List[Dict]] = {"train": [], "val": [], "test": []}
    for key in group_keys:
        items = groups[key]
        if len(splits["train"]) < target_train:
            splits["train"].extend(items)
        elif len(splits["val"]) < target_val:
            splits["val"].extend(items)
        else:
            splits["test"].extend(items)

    # Ensure non-empty val/test if there are at least 3 records
    if total >= 3:
        if not splits["val"] and len(splits["train"]) > 1:
            splits["val"].append(splits["train"].pop())
        if not splits["test"] and len(splits["train"]) > 1:
            splits["test"].append(splits["train"].pop())
        if not splits["test"] and len(splits["val"]) > 1:
            splits["test"].append(splits["val"].pop())

    return splits


def prepare_dataset(
    raw_dir: Path,
    out_dir: Path,
    labels_path: Path,
    train_ratio: float = 0.70,
    val_ratio: float = 0.15,
    min_dim: int = 128,
    group_delimiter: str = "__",
    seed: int = 42,
    inspect_only: bool = False,
) -> Dict:
    if train_ratio + val_ratio >= 1.0 or train_ratio <= 0 or val_ratio <= 0:
        raise ValueError("train_ratio and val_ratio must be positive and sum to less than 1.0.")

    scan = scan_raw_dataset(raw_dir, min_dim=min_dim, group_delimiter=group_delimiter)
    classes = scan["classes"]
    class_counts = {c: len(scan["classRecords"][c]) for c in classes}

    summary = {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "rawDir": str(raw_dir),
        "outDir": str(out_dir),
        "classes": classes,
        "classCounts": class_counts,
        "totalValidUnique": scan["totalValid"],
        "rejectedCount": len(scan["rejected"]),
        "duplicateCount": len(scan["duplicates"]),
        "warnings": scan["warnings"],
        "splitCounts": {},
        "seed": seed,
        "groupDelimiter": group_delimiter,
    }

    if inspect_only or scan["totalValid"] == 0:
        return summary

    # Clean output split folders before copying fresh splits
    for split_name in ("train", "val", "test"):
        split_dir = out_dir / split_name
        if split_dir.exists():
            shutil.rmtree(split_dir)
        split_dir.mkdir(parents=True, exist_ok=True)

    rng = random.Random(seed)
    split_counts: Dict[str, Dict[str, int]] = {"train": {}, "val": {}, "test": {}}

    for cls_name in classes:
        records = scan["classRecords"][cls_name]
        splits = split_groups(records, train_ratio, val_ratio, rng)
        for split_name, items in splits.items():
            dest_dir = out_dir / split_name / cls_name
            dest_dir.mkdir(parents=True, exist_ok=True)
            for idx, rec in enumerate(items):
                src = Path(rec["path"])
                dest_name = f"{idx:05d}_{rec['hash'][:8]}{src.suffix.lower()}"
                shutil.copy2(src, dest_dir / dest_name)
            split_counts[split_name][cls_name] = len(items)

    summary["splitCounts"] = split_counts

    out_dir.mkdir(parents=True, exist_ok=True)
    (out_dir / "dataset_report.json").write_text(
        json.dumps(summary, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    labels_path.parent.mkdir(parents=True, exist_ok=True)
    labels_path.write_text(json.dumps(classes, indent=2, ensure_ascii=False), encoding="utf-8")
    return summary


def main() -> None:
    parser = argparse.ArgumentParser(description="Inspect and split crop disease datasets safely.")
    parser.add_argument("--raw-dir", type=Path, default=Path("data/raw"))
    parser.add_argument("--out-dir", type=Path, default=Path("data/processed"))
    parser.add_argument("--labels-path", type=Path, default=Path("models/labels.json"))
    parser.add_argument("--train-ratio", type=float, default=0.70)
    parser.add_argument("--val-ratio", type=float, default=0.15)
    parser.add_argument("--min-dim", type=int, default=128)
    parser.add_argument("--group-delimiter", type=str, default="__")
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--inspect-only", action="store_true")
    args = parser.parse_args()

    summary = prepare_dataset(
        raw_dir=args.raw_dir,
        out_dir=args.out_dir,
        labels_path=args.labels_path,
        train_ratio=args.train_ratio,
        val_ratio=args.val_ratio,
        min_dim=args.min_dim,
        group_delimiter=args.group_delimiter,
        seed=args.seed,
        inspect_only=args.inspect_only,
    )
    print(json.dumps(summary, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
