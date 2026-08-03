from datetime import UTC, datetime, timedelta
from typing import Annotated

from fastapi import APIRouter, Query
from sqlalchemy import case, func, select

from app.api.dependencies import CurrentUser, DatabaseSession
from app.api.routes.scanner import _response
from app.models.scan import Scan
from app.schemas.scanner import ScanResponse

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/stats")
def get_stats(user: CurrentUser, db: DatabaseSession) -> dict[str, int]:
    grouped = db.execute(
        select(Scan.prediction, func.count())
        .where(Scan.user_id == user.id)
        .group_by(Scan.prediction)
    ).all()
    counts = {name: count for name, count in grouped}
    return {
        "total_scanned": sum(counts.values()),
        "safe": counts.get("safe", 0),
        "suspicious": counts.get("suspicious", 0),
        "phishing": counts.get("phishing", 0),
    }


@router.get("/recent-scans", response_model=list[ScanResponse])
def recent_scans(
    user: CurrentUser,
    db: DatabaseSession,
    limit: Annotated[int, Query(ge=1, le=20)] = 8,
) -> list[ScanResponse]:
    scans = db.scalars(
        select(Scan).where(Scan.user_id == user.id).order_by(Scan.created_at.desc()).limit(limit)
    ).all()
    return [_response(scan) for scan in scans]


@router.get("/risk-distribution")
def risk_distribution(user: CurrentUser, db: DatabaseSession) -> list[dict[str, int | str]]:
    result = db.execute(
        select(
            case(
                (Scan.risk_score < 30, "low"),
                (Scan.risk_score < 60, "medium"),
                (Scan.risk_score < 80, "high"),
                else_="critical",
            ).label("category"),
            func.count().label("count"),
        )
        .where(Scan.user_id == user.id)
        .group_by("category")
    ).all()
    return [{"category": category, "count": count} for category, count in result]


@router.get("/scan-history")
def scan_history(
    user: CurrentUser,
    db: DatabaseSession,
    days: Annotated[int, Query(ge=1, le=90)] = 14,
) -> list[dict[str, int | str]]:
    start = datetime.now(UTC) - timedelta(days=days - 1)
    result = db.execute(
        select(func.date(Scan.created_at), func.count())
        .where(Scan.user_id == user.id, Scan.created_at >= start)
        .group_by(func.date(Scan.created_at))
        .order_by(func.date(Scan.created_at))
    ).all()
    return [{"date": str(day), "count": count} for day, count in result]
