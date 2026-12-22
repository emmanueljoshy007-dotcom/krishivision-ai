from io import BytesIO
from typing import Tuple

import numpy as np
from fastapi import HTTPException, status
from PIL import Image, UnidentifiedImageError

ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/jpg", "image/png", "image/webp"}
IMAGE_SIZE = (224, 224)


def load_and_validate_image(
    raw_bytes: bytes,
    content_type: str | None,
    max_size_mb: int,
    min_dimension: int,
) -> Image.Image:
    """Validate uploaded image type, byte size, integrity, and minimum dimensions."""
    if content_type and content_type.lower() not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported image format '{content_type}'. Allowed: JPEG, PNG, WEBP.",
        )

    max_bytes = max_size_mb * 1024 * 1024
    if not raw_bytes or len(raw_bytes) > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Image must be non-empty and smaller than {max_size_mb} MB.",
        )

    try:
        image = Image.open(BytesIO(raw_bytes))
        image.verify()
        image = Image.open(BytesIO(raw_bytes)).convert("RGB")
    except (UnidentifiedImageError, OSError) as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is not a valid readable image.",
        ) from exc

    width, height = image.size
    if width < min_dimension or height < min_dimension:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Image resolution ({width}x{height}) is too low. Minimum is {min_dimension}x{min_dimension}.",
        )

    return image


def preprocess_for_efficientnet(image: Image.Image) -> np.ndarray:
    """
    Resize and convert image to EfficientNet-B0 float32 batch tensor [1, 224, 224, 3] in [0, 255].
    Matches Keras EfficientNetB0's built-in rescaling layer identically to avoid train/serve skew.
    """
    resized = image.resize(IMAGE_SIZE, Image.Resampling.BILINEAR)
    arr = np.asarray(resized, dtype=np.float32)
    return np.expand_dims(arr, axis=0)


def check_image_brightness(image: Image.Image) -> Tuple[bool, str]:
    """Check for extremely dark or overexposed photographs."""
    gray = np.asarray(image.convert("L"), dtype=np.float32)
    mean_brightness = float(np.mean(gray))
    if mean_brightness < 25.0:
        return False, "Photograph is too dark. Please retake in better natural daylight."
    if mean_brightness > 240.0:
        return False, "Photograph is overexposed. Please avoid harsh glare."
    return True, "ok"


def estimate_sharpness(image: Image.Image) -> float:
    """
    Estimate image sharpness using the variance of a discrete 2D Laplacian filter (pure NumPy).
    Low variance indicates strong blur or a flat/blank image.
    """
    gray = np.asarray(image.convert("L").resize((256, 256), Image.Resampling.BILINEAR), dtype=np.float32)
    laplacian = (
        -4.0 * gray[1:-1, 1:-1]
        + gray[:-2, 1:-1]
        + gray[2:, 1:-1]
        + gray[1:-1, :-2]
        + gray[1:-1, 2:]
    )
    return float(np.var(laplacian))


def assess_image_quality(image: Image.Image, min_sharpness: float = 20.0) -> Tuple[bool, str]:
    """Run brightness and blur/flat-image quality checks before model inference."""
    bright_ok, bright_msg = check_image_brightness(image)
    if not bright_ok:
        return False, bright_msg

    sharpness = estimate_sharpness(image)
    if sharpness < min_sharpness:
        return (
            False,
            "Photograph appears blurry or lacks leaf detail. Please hold the camera steady and retake closer in daylight.",
        )
    return True, "ok"
