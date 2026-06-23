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
