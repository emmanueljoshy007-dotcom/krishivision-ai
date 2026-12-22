from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    ai_service_host: str = "127.0.0.1"
    ai_service_port: int = 8000
    ai_service_api_key: str = "change-me-local-dev-key"

    model_path: Path = Path("models/krishivision_efficientnetb0.keras")
    labels_path: Path = Path("models/labels.json")
    model_version: str = "untrained-phase1"

    confidence_threshold: float = 0.70
    max_image_size_mb: int = 10
    min_image_dimension: int = 128


settings = Settings()
