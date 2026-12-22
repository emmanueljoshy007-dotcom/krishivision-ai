import json
from typing import List, Optional

from app.config import settings
from app.schemas import PredictionCandidate, PredictionResponse

# If top-1 and top-2 probabilities are closer than this margin, flag as uncertain
AMBIGUITY_MARGIN = 0.15


class DiseasePredictor:
    """
    Loads the trained EfficientNet-B0 Keras model, labels JSON, and optional metadata JSON.
    Implements strict uncertainty safety:
      - Returns MODEL_NOT_TRAINED when no real trained artifact exists (never fabricates results).
      - Flags UNCERTAIN when confidence < threshold OR top-1 vs top-2 margin is too narrow.
      - Never derives severity from classification confidence.
    """

    def __init__(self) -> None:
        self.model = None
        self.labels: List[str] = []
        self.model_loaded = False
        self.model_evaluated = False
        self.model_version = settings.model_version
        self.metadata_path = settings.model_path.parent / "model_metadata.json"
        self._try_load()

    def _try_load(self) -> None:
        if not settings.model_path.exists() or not settings.labels_path.exists():
            self.model_loaded = False
            return

        try:
            import tensorflow as tf  # Lazy import so /ai/health works cleanly without TF

            self.labels = json.loads(settings.labels_path.read_text(encoding="utf-8"))
            self.model = tf.keras.models.load_model(settings.model_path)
            self.model_loaded = True

            if self.metadata_path.exists():
                meta = json.loads(self.metadata_path.read_text(encoding="utf-8"))
                self.model_version = str(meta.get("versionTag", self.model_version))
                self.model_evaluated = bool(meta.get("evaluatedOnTestSet", False))
        except Exception:
            self.model = None
            self.labels = []
            self.model_loaded = False
            self.model_evaluated = False

    def predict(self, image_batch, selected_crop: Optional[str] = None) -> PredictionResponse:
        if not self.model_loaded or self.model is None or not self.labels:
            return PredictionResponse(
                status="MODEL_NOT_TRAINED",
                isUncertain=True,
                message=(
                    "No trained EfficientNet-B0 model artifact is loaded yet. "
                    "Prepare verified datasets and run ml/train.py + ml/evaluate.py (see ml/DATASET_GUIDE.md)."
                ),
                modelVersion=self.model_version,
            )

        probs = self.model.predict(image_batch, verbose=0)[0]
        prob_map = {label: round(float(prob), 6) for label, prob in zip(self.labels, probs)}
        sorted_items = sorted(prob_map.items(), key=lambda item: item[1], reverse=True)

        candidates = []
        for label, prob in sorted_items[:5]:
            crop_name, disease_name = self._split_label(label)
            candidates.append(
                PredictionCandidate(
                    label=label,
                    crop=crop_name,
                    disease=disease_name,
                    probability=prob,
                )
            )

        top = candidates[0]
        second_prob = candidates[1].probability if len(candidates) > 1 else 0.0
        low_confidence = top.probability < settings.confidence_threshold
        ambiguous = (top.probability - second_prob) < AMBIGUITY_MARGIN

        if low_confidence or ambiguous:
            return PredictionResponse(
                status="UNCERTAIN",
                crop=selected_crop or top.crop,
                disease=None,
                confidence=top.probability,
                severity="Severity assessment unavailable",
                isUncertain=True,
                message=(
                    "Unable to identify this condition reliably. "
                    "Please upload a clearer photograph or consult an agricultural expert."
                ),
                modelVersion=self.model_version,
                candidates=candidates,
                classProbabilities=prob_map,
            )

        crop_note = ""
        if selected_crop and top.crop != "Unknown" and selected_crop.lower() != top.crop.lower():
            crop_note = (
                f" Note: Selected crop was '{selected_crop}', but visual prediction resembles '{top.crop}'. "
                "Please double-check the photograph."
            )

        return PredictionResponse(
            status="PREDICTED",
            crop=top.crop,
            disease=top.disease,
            confidence=top.probability,
            severity="Severity assessment unavailable",
            isUncertain=False,
            message=(
                "Prediction completed. Confidence is NOT diagnostic accuracy — "
                "always confirm with a local agricultural expert." + crop_note
            ),
            modelVersion=self.model_version,
            candidates=candidates,
            classProbabilities=prob_map,
        )

    @staticmethod
    def _split_label(raw_label: str) -> tuple[str, str]:
        if "___" in raw_label:
            crop, disease = raw_label.split("___", 1)
            return crop.replace("_", " ").strip(), disease.replace("_", " ").strip()
        return "Unknown", raw_label.replace("_", " ").strip()
