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
    if not payload.confirm_external_submission:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Explicit confirmation is required before external URL submission",
        )
    scan = db.scalar(select(Scan).where(Scan.id == payload.scan_id, Scan.user_id == user.id))
    if scan is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Scan not found")
    try:
        detection_status, details = await check_provider(scan.normalized_url, payload.provider)
    except UnsafeExternalCheck as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc)
        ) from exc

    result = ThreatIntelligenceResult(
        scan_id=scan.id,
        provider=payload.provider,
        detection_status=detection_status,
        detection_details=details,
    )
    db.add(result)
    db.commit()
    db.refresh(result)
    return ThreatCheckResponse(
        provider=result.provider,
        detection_status=result.detection_status,
        detection_details=result.detection_details,
        checked_at=result.checked_at or datetime.now(UTC),
    )
