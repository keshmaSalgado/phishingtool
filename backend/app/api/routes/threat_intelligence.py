from datetime import UTC, datetime

from fastapi import APIRouter, HTTPException, Request, status
from sqlalchemy import select

from app.api.dependencies import CurrentUser, DatabaseSession
from app.core.limiter import limiter
from app.models.scan import Scan
from app.models.threat_intelligence import ThreatIntelligenceResult
from app.schemas.scanner import ThreatCheckRequest, ThreatCheckResponse
from app.services.threat_intelligence import UnsafeExternalCheck, check_provider

router = APIRouter(prefix="/threat-intelligence", tags=["threat intelligence"])


@router.post("/check", response_model=ThreatCheckResponse)
@limiter.limit("5/minute")
async def check_threat_intelligence(
    payload: ThreatCheckRequest,
    request: Request,
    db: DatabaseSession,
    user: CurrentUser,
) -> ThreatCheckResponse:
