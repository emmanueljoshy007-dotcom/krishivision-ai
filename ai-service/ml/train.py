"""
KrishiVision AI — EfficientNet-B0 Transfer Learning & Fine-Tuning Pipeline.

Two-stage training:
  Stage 1: Frozen EfficientNet-B0 backbone, train classification head with Adam(1e-3).
  Stage 2: Unfreeze top N layers (keeping BatchNormalization frozen), fine-tune with Adam(1e-5).

Important preprocessing note:
  Keras EfficientNetB0 expects float32 pixel values in [0, 255] because it includes
  built-in rescaling/normalization layers. This matches app/preprocessing.py identically
  to avoid train/serve skew.

Usage:
    python ml/train.py --data-dir data/processed --epochs-head 10 --epochs-finetune 15
"""

from __future__ import annotations

import argparse
import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict, Tuple

IMAGE_SIZE: Tuple[int, int] = (224, 224)


def compute_class_weights(class_counts: Dict[int, int]) -> Dict[int, float]:
    total = sum(class_counts.values())
    n_classes = len(class_counts)
    return {
        idx: round(total / (n_classes * max(count, 1)), 4)
        for idx, count in class_counts.items()
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Train EfficientNet-B0 crop disease classifier.")
    parser.add_argument("--data-dir", type=Path, default=Path("data/processed"))
    parser.add_argument("--model-out", type=Path, default=Path("models/krishivision_efficientnetb0.keras"))
    parser.add_argument("--labels-out", type=Path, default=Path("models/labels.json"))
    parser.add_argument("--history-out", type=Path, default=Path("models/training_history.json"))
    parser.add_argument("--metadata-out", type=Path, default=Path("models/model_metadata.json"))
    parser.add_argument("--curves-out", type=Path, default=Path("models/training_curves.png"))
    parser.add_argument("--model-version", type=str, default="efficientnetb0-v1.0")
    parser.add_argument("--batch-size", type=int, default=16)
    parser.add_argument("--epochs-head", type=int, default=10)
    parser.add_argument("--epochs-finetune", type=int, default=15)
    parser.add_argument("--unfreeze-layers", type=int, default=30)
    parser.add_argument("--dropout", type=float, default=0.30)
    parser.add_argument("--seed", type=int, default=42)
    args = parser.parse_args()

    train_dir = args.data_dir / "train"
    val_dir = args.data_dir / "val"
    if not train_dir.exists() or not val_dir.exists():
        raise SystemExit(
            f"Processed train/val directories not found under {args.data_dir}. "
            "Run `python ml/prepare_dataset.py` first with verified datasets in data/raw/."
        )

    import numpy as np
    import tensorflow as tf
    from tensorflow.keras import layers, models

    tf.keras.utils.set_random_seed(args.seed)

    train_ds = tf.keras.utils.image_dataset_from_directory(
        train_dir,
        image_size=IMAGE_SIZE,
        batch_size=args.batch_size,
        label_mode="categorical",
        shuffle=True,
        seed=args.seed,
    )
    val_ds = tf.keras.utils.image_dataset_from_directory(
        val_dir,
        image_size=IMAGE_SIZE,
        batch_size=args.batch_size,
        label_mode="categorical",
        shuffle=False,
    )

    class_names = list(train_ds.class_names)
    num_classes = len(class_names)
    if num_classes < 2:
        raise SystemExit(f"Need at least 2 classes to train, found: {class_names}")

    # Compute class weights from training folder counts
    class_counts = {
        idx: sum(1 for p in (train_dir / name).iterdir() if p.is_file())
        for idx, name in enumerate(class_names)
    }
    class_weights = compute_class_weights(class_counts)
    print(f"Training {num_classes} classes: {class_names}")
    print(f"Train counts: {class_counts} | Class weights: {class_weights}")

    autotune = tf.data.AUTOTUNE
    train_ds = train_ds.prefetch(buffer_size=autotune)
    val_ds = val_ds.prefetch(buffer_size=autotune)

    # Data augmentation (active only during training)
    data_augmentation = models.Sequential(
        [
            layers.RandomFlip("horizontal"),
            layers.RandomRotation(0.15),
            layers.RandomZoom(0.15),
            layers.RandomContrast(0.15),
        ],
        name="data_augmentation",
    )

    base_model = tf.keras.applications.EfficientNetB0(
        include_top=False,
        weights="imagenet",
        input_shape=(IMAGE_SIZE[0], IMAGE_SIZE[1], 3),
    )
    base_model.trainable = False

    inputs = layers.Input(shape=(IMAGE_SIZE[0], IMAGE_SIZE[1], 3), name="image_input")
    x = data_augmentation(inputs)
    x = base_model(x, training=False)
    x = layers.GlobalAveragePooling2D(name="gap")(x)
    x = layers.Dropout(args.dropout, name="dropout")(x)
    outputs = layers.Dense(num_classes, activation="softmax", name="predictions")(x)
    model = models.Model(inputs, outputs, name="KrishiVision_EfficientNetB0")

    args.model_out.parent.mkdir(parents=True, exist_ok=True)
    callbacks = [
        tf.keras.callbacks.ModelCheckpoint(
            filepath=str(args.model_out),
            monitor="val_accuracy",
            mode="max",
            save_best_only=True,
            verbose=1,
        ),
        tf.keras.callbacks.EarlyStopping(
            monitor="val_loss",
            patience=5,
            restore_best_weights=True,
            verbose=1,
        ),
        tf.keras.callbacks.ReduceLROnPlateau(
            monitor="val_loss",
            factor=0.3,
            patience=2,
            min_lr=1e-6,
            verbose=1,
        ),
    ]

    # Stage 1: Train classification head
    print("\n=== Stage 1: Transfer Learning (frozen backbone) ===")
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=1e-3),
        loss="categorical_crossentropy",
        metrics=["accuracy"],
    )
    hist1 = model.fit(
        train_ds,
        validation_data=val_ds,
        epochs=args.epochs_head,
        class_weight=class_weights,
        callbacks=callbacks,
    )

    # Stage 2: Fine-tune top backbone layers
    print(f"\n=== Stage 2: Fine-Tuning top {args.unfreeze_layers} layers ===")
    base_model.trainable = True
    freeze_until = max(0, len(base_model.layers) - args.unfreeze_layers)
    for layer in base_model.layers[:freeze_until]:
        layer.trainable = False
    for layer in base_model.layers:
        if isinstance(layer, layers.BatchNormalization):
            layer.trainable = False

    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=1e-5),
        loss="categorical_crossentropy",
        metrics=["accuracy"],
    )
    hist2 = model.fit(
        train_ds,
        validation_data=val_ds,
        epochs=args.epochs_finetune,
        class_weight=class_weights,
        callbacks=callbacks,
    )

    combined_history = {
        key: [float(v) for v in (hist1.history.get(key, []) + hist2.history.get(key, []))]
        for key in ("accuracy", "val_accuracy", "loss", "val_loss")
    }
    combined_history["stage1Epochs"] = len(hist1.history.get("loss", []))
    combined_history["stage2Epochs"] = len(hist2.history.get("loss", []))

    args.labels_out.write_text(json.dumps(class_names, indent=2, ensure_ascii=False), encoding="utf-8")
    args.history_out.write_text(json.dumps(combined_history, indent=2), encoding="utf-8")

    # Save training curves if matplotlib is available
    try:
        import matplotlib.pyplot as plt

        epochs_range = range(1, len(combined_history["loss"]) + 1)
        fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(11, 4.2))
        ax1.plot(epochs_range, combined_history["accuracy"], label="Train Accuracy")
        ax1.plot(epochs_range, combined_history["val_accuracy"], label="Val Accuracy")
        ax1.axvline(combined_history["stage1Epochs"], color="gray", linestyle="--", label="Fine-tune start")
        ax1.set_title("Accuracy")
        ax1.set_xlabel("Epoch")
        ax1.legend()

        ax2.plot(epochs_range, combined_history["loss"], label="Train Loss")
        ax2.plot(epochs_range, combined_history["val_loss"], label="Val Loss")
        ax2.axvline(combined_history["stage1Epochs"], color="gray", linestyle="--", label="Fine-tune start")
        ax2.set_title("Loss")
        ax2.set_xlabel("Epoch")
        ax2.legend()

        plt.tight_layout()
        fig.savefig(args.curves_out, dpi=150)
        plt.close(fig)
        print(f"Saved training curves to {args.curves_out}")
    except ImportError:
        print("matplotlib not installed; skipping training_curves.png.")

    best_val_acc = max(combined_history["val_accuracy"]) if combined_history["val_accuracy"] else None
    metadata = {
        "versionTag": args.model_version,
        "architecture": "EfficientNet-B0 (Transfer Learning + Fine-Tuning)",
        "trainedAt": datetime.now(timezone.utc).isoformat(),
        "imageSize": list(IMAGE_SIZE),
        "numClasses": num_classes,
        "classes": class_names,
        "trainCounts": class_counts,
        "bestValAccuracy": round(float(best_val_acc), 4) if best_val_acc is not None else None,
        "evaluatedOnTestSet": False,
        "note": "Run ml/evaluate.py next to measure unbiased held-out test metrics.",
    }
    args.metadata_out.write_text(json.dumps(metadata, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"\nSaved model to {args.model_out}")
    print(f"Saved metadata to {args.metadata_out}")
    print("Next step: run `python ml/evaluate.py` to evaluate on data/processed/test/.")


if __name__ == "__main__":
    main()
