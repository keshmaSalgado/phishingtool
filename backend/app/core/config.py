from functools import lru_cache

from pydantic import Field, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        env_ignore_empty=True,
        extra="ignore",
    )

    app_env: str = "development"
    secret_key: str = Field(default="development-only-change-before-deploying", min_length=32)
    database_url: str = "postgresql+psycopg://phishshield:phishshield@localhost:5432/phishshield"
    access_token_expire_minutes: int = Field(default=30, gt=0, le=1440)
    frontend_origins: str = "http://localhost:5173"
    model_path: str = "backend/app/ml/model.joblib"
    training_data_path: str | None = None
    virustotal_api_key: str | None = None
    google_safe_browsing_api_key: str | None = None

    @model_validator(mode="after")
    def require_production_secret(self) -> "Settings":
        if self.app_env.lower() == "production" and self.secret_key == (
            "development-only-change-before-deploying"
        ):
            raise ValueError("SECRET_KEY must be configured in production")
        return self

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.frontend_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
