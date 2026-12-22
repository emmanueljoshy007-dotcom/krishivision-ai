"""
KrishiVision AI — Held-Out Test Set Model Evaluation Script.

Computes:
  - Overall test accuracy
  - Macro & weighted Precision, Recall, F1-score
  - Per-class classification report
  - Confidence calibration stats & accuracy at threshold (default 0.70)
  - Confusion matrix PNG (models/confusion_matrix.png)
  - Structured JSON report (models/evaluation_report.json)

Updates models/model_metadata.json with the verified test-set metrics.

Usage:
    python ml/evaluate.py --data-dir data/processed --threshold 0.70
"""

from __future__ import annotations

import argparse
import json
from datetime import datetime, timezone
from pathlib import Path


def main() -> None:
    parser = argparse.ArgumentParser(description="Evaluate trained EfficientNet-B0 model on test split.")
    parser.add_argument("--data-dir", type=Path, default=Path("data/processed"))
    parser.add_argument("--model-path", type=Path, default=Path("models/krishivision_efficientnetb0.keras"))
    parser.add_argument("--labels-path", type=Path, default=Path("models/labels.json"))
    parser.add_argument("--report-out", type=Path, default=Path("models/evaluation_report.json"))
    parser.add_argument("--cm-out", type=Path, default=Path("models/confusion_matrix.png"))
    parser.add_argument("--metadata-path", type=Path, default=Path("models/model_metadata.json"))
    parser.add_argument("--batch-size", type=int, default=16)
    parser.add_argument("--threshold", type=float, default=0.70)
    args = parser.parse_args()

    test_dir = args.data_dir / "test"
    if not args.model_path.exists() or not args.labels_path.exists():
        raise SystemExit(
            "Trained model or labels.json not found in models/. Run `python ml/train.py` first."
        )
    if not test_dir.exists():
        raise SystemExit(f"Test split not found at {test_dir}. Run `python ml/prepare_dataset.py` first.")

    import numpy as np
    import tensorflow as tf
    from sklearn.metrics import (
        accuracy_score,
        classification_report,
        confusion_matrix,
        f1_score,
        precision_score,
        recall_score,
    )

    labels = json.loads(args.labels_path.read_text(encoding="utf-8"))
    model = tf.keras.models.load_model(args.model_path)

    test_ds = tf.keras.utils.image_dataset_from_directory(
        test_dir,
        image_size=(224, 224),
        batch_size=args.batch_size,
        label_mode="int",
        class_names=labels,
        shuffle=False,
    )

    y_true = np.concatenate([y.numpy() for _, y in test_ds], axis=0)
    probs = model.predict(test_ds, verbose=1)
    y_pred = np.argmax(probs, axis=1)
    confidences = np.max(probs, axis=1)

    overall_acc = float(accuracy_score(y_true, y_pred))
    macro_p = float(precision_score(y_true, y_pred, average="macro", zero_division=0))
    macro_r = float(recall_score(y_true, y_pred, average="macro", zero_division=0))
    macro_f1 = float(f1_score(y_true, y_pred, average="macro", zero_division=0))
    weighted_f1 = float(f1_score(y_true, y_pred, average="weighted", zero_division=0))

    per_class = classification_report(
        y_true, y_pred, target_names=labels, output_dict=True, zero_division=0
    )
    cm = confusion_matrix(y_true, y_pred, labels=list(range(len(labels))))

    # Uncertainty threshold coverage & selective accuracy
    accepted_mask = confidences >= args.threshold
    accepted_count = int(np.sum(accepted_mask))
    coverage = float(accepted_count / max(len(y_true), 1))
    selective_acc = (
        float(accuracy_score(y_true[accepted_mask], y_pred[accepted_mask]))
        if accepted_count > 0
        else None
    )

    correct_mask = y_true == y_pred
    report = {
        "evaluatedAt": datetime.now(timezone.utc).isoformat(),
        "testSamples": int(len(y_true)),
        "accuracy": round(overall_acc, 4),
        "macroPrecision": round(macro_p, 4),
        "macroRecall": round(macro_r, 4),
        "macroF1": round(macro_f1, 4),
        "weightedF1": round(weighted_f1, 4),
        "confidenceThreshold": args.threshold,
        "coverageAtThreshold": round(coverage, 4),
        "selectiveAccuracyAtThreshold": round(selective_acc, 4) if selective_acc is not None else None,
        "meanConfidenceCorrect": round(float(np.mean(confidences[correct_mask])), 4) if np.any(correct_mask) else None,
        "meanConfidenceIncorrect": round(float(np.mean(confidences[~correct_mask])), 4) if np.any(~correct_mask) else None,
        "labels": labels,
        "confusionMatrix": cm.tolist(),
        "perClassReport": per_class,
        "note": "Classification confidence is NOT equal to diagnostic certainty or disease severity.",
    }

    args.report_out.parent.mkdir(parents=True, exist_ok=True)
    args.report_out.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")

    # Save confusion matrix heatmap if matplotlib is available
    try:
        import matplotlib.pyplot as plt

        fig_size = max(6, len(labels) * 0.9)
        fig, ax = plt.subplots(figsize=(fig_size, fig_size * 0.85))
        im = ax.imshow(cm, interpolation="nearest", cmap="Greens")
        fig.colorbar(im, ax=ax)
        ax.set_xticks(range(len(labels)))
        ax.set_yticks(range(len(labels)))
        ax.set_xticklabels(labels, rotation=45, ha="right", fontsize=8)
        ax.set_yticklabels(labels, fontsize=8)
        ax.set_xlabel("Predicted Label")
        ax.set_ylabel("True Label")
        ax.set_title("KrishiVision AI — Confusion Matrix (Test Split)")

        thresh = cm.max() / 2.0 if cm.size else 0
        for i in range(cm.shape[0]):
            for j in range(cm.shape[1]):
                ax.text(
                    j,
                    i,
                    format(cm[i, j], "d"),
                    ha="center",
                    va="center",
                    color="white" if cm[i, j] > thresh else "black",
                    fontsize=8,
                )

        plt.tight_layout()
        fig.savefig(args.cm_out, dpi=150)
        plt.close(fig)
        print(f"Saved confusion matrix to {args.cm_out}")
    except ImportError:
        print("matplotlib not installed; skipping confusion_matrix.png.")

    if args.metadata_path.exists():
        metadata = json.loads(args.metadata_path.read_text(encoding="utf-8"))
    else:
        metadata = {}
    metadata["evaluatedOnTestSet"] = True
    metadata["testMetrics"] = {
        "testSamples": report["testSamples"],
        "accuracy": report["accuracy"],
        "macroF1": report["macroF1"],
        "weightedF1": report["weightedF1"],
        "selectiveAccuracyAtThreshold": report["selectiveAccuracyAtThreshold"],
        "evaluatedAt": report["evaluatedAt"],
    }
    args.metadata_path.write_text(json.dumps(metadata, indent=2, ensure_ascii=False), encoding="utf-8")

    print("\n=== Evaluation Summary ===")
    print(json.dumps({k: report[k] for k in ("testSamples", "accuracy", "macroPrecision", "macroRecall", "macroF1", "coverageAtThreshold", "selectiveAccuracyAtThreshold")}, indent=2))
    print(f"\nFull report saved to {args.report_out}")


if __name__ == "__main__":
    main()
