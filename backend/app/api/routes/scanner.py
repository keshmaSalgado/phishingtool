from datetime import UTC, date, datetime, time
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, HTTPException, Query, Request, Response, status
from sqlalchemy import func, select

from app.api.dependencies import CurrentUser, DatabaseSession
from app.core.limiter import limiter
from app.models.scan import Scan
from app.schemas.scanner import ScanListResponse, ScanRequest, ScanResponse
from app.services.prediction_service import predict
from app.services.risk_scoring import score_features
from app.services.url_analyzer import InvalidURL, analyze_url

router = APIRouter(prefix="/scanner", tags=["scanner"])


def _response(scan: Scan) -> ScanResponse:
    risk = score_features(scan.extracted_features)
    return ScanResponse(
        id=scan.id,
        original_url=scan.original_url,
        normalized_url=scan.normalized_url,
        prediction=scan.prediction,
        risk_score=scan.risk_score,
        risk_category=risk.category,
        confidence=scan.confidence,
        confidence_kind=scan.confidence_kind,
        model_prediction=scan.model_prediction,
        model_influences=scan.model_influences,
        explanation=scan.explanation,
        extracted_features=scan.extracted_features,
        detected_indicators=scan.detected_indicators,
        created_at=scan.created_at,
    )


@router.post("/scan", response_model=ScanResponse, status_code=status.HTTP_201_CREATED)
@limiter.limit("10/minute")
def scan_url(
    payload: ScanRequest,
    request: Request,
    response: Response,
    db: DatabaseSession,
    user: CurrentUser,
) -> ScanResponse:
    try:
        analyzed = analyze_url(payload.url)
    except InvalidURL as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc)
        ) from exc

    assessment, confidence, confidence_kind, model_prediction, model_influences = predict(
        analyzed.features
    )
    if confidence_kind == "heuristic":
        explanation = (
            "This is a transparent URL-structure heuristic, not a trained-model verdict or "
            "a reputation check. HTTPS is not treated as proof of safety."
        )
    else:
        explanation = (
            "The final classification is the more cautious of the configured model and static URL "
            "rules; the 0–100 score is rule-based. Model confidence is not the probability that a "
            "website is malicious, and HTTPS alone is not proof of safety."
        )
    scan = Scan(
        user_id=user.id,
        original_url=analyzed.original_url,
        normalized_url=analyzed.normalized_url,
        prediction=assessment.prediction,
        risk_score=assessment.score,
        confidence=confidence,
        confidence_kind=confidence_kind,
        model_prediction=model_prediction,
        model_influences=model_influences,
        explanation=explanation,
        extracted_features=analyzed.features,
        detected_indicators=analyzed.indicators,
    )
    db.add(scan)
    db.commit()
    db.refresh(scan)
    return _response(scan)


@router.get("/history", response_model=ScanListResponse)
def get_history(
    user: CurrentUser,
    db: DatabaseSession,
    q: Annotated[str | None, Query(max_length=200)] = None,
    classification: Annotated[str | None, Query(pattern=r"^(safe|suspicious|phishing)$")] = None,
    start_date: date | None = None,
    end_date: date | None = None,
    limit: Annotated[int, Query(ge=1, le=100)] = 25,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> ScanListResponse:
    if start_date and end_date and start_date > end_date:
        raise HTTPException(status_code=422, detail="start_date must be on or before end_date")
    filters = [Scan.user_id == user.id]
    if q:
        filters.append(Scan.normalized_url.ilike(f"%{q}%"))
    if classification:
        filters.append(Scan.prediction == classification)
    if start_date:
        filters.append(Scan.created_at >= datetime.combine(start_date, time.min, UTC))
    if end_date:
        filters.append(Scan.created_at < datetime.combine(end_date, time.max, UTC))

    total = db.scalar(select(func.count()).select_from(Scan).where(*filters)) or 0
    scans = db.scalars(
        select(Scan).where(*filters).order_by(Scan.created_at.desc()).limit(limit).offset(offset)
    ).all()
    return ScanListResponse(
        items=[_response(scan) for scan in scans],
        total=total,
        limit=limit,
        offset=offset,
    )


@router.get("/{scan_id}", response_model=ScanResponse)
def get_scan(scan_id: UUID, user: CurrentUser, db: DatabaseSession) -> ScanResponse:
    scan = db.scalar(select(Scan).where(Scan.id == scan_id, Scan.user_id == user.id))
    if scan is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Scan not found")
    return _response(scan)


@router.delete("/{scan_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_scan(scan_id: UUID, user: CurrentUser, db: DatabaseSession) -> Response:
    scan = db.scalar(select(Scan).where(Scan.id == scan_id, Scan.user_id == user.id))
    if scan is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Scan not found")
    db.delete(scan)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
