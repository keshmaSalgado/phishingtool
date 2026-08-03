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
