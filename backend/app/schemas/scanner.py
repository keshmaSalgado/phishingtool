from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class ScanRequest(BaseModel):
    url: str = Field(min_length=1, max_length=2048)


class ScanResponse(BaseModel):
    id: UUID
    original_url: str
    normalized_url: str
    prediction: str
    risk_score: int
    risk_category: str
    confidence: float
    confidence_kind: str
    model_prediction: str | None
    model_influences: list[str]
    explanation: str
    extracted_features: dict[str, int | float]
    detected_indicators: list[str]
    created_at: datetime


class ScanListResponse(BaseModel):
    items: list[ScanResponse]
    total: int
    limit: int
    offset: int


class ThreatCheckRequest(BaseModel):
    scan_id: UUID
    provider: str = Field(pattern=r"^(virustotal|google_safe_browsing)$")
    confirm_external_submission: bool


class ThreatCheckResponse(BaseModel):
    provider: str
    detection_status: str
    detection_details: dict[str, int | str | bool | None]
    checked_at: datetime


class ScanORMResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    original_url: str
    normalized_url: str
    prediction: str
    risk_score: int
    confidence: float
    confidence_kind: str
    model_prediction: str | None
    model_influences: list[str]
    explanation: str
    extracted_features: dict[str, int | float]
    detected_indicators: list[str]
    created_at: datetime
