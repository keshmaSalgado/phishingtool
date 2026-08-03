from datetime import UTC, datetime

from fastapi import APIRouter, HTTPException, Request, status
from sqlalchemy import select

from app.api.dependencies import CurrentUser, DatabaseSession
from app.core.limiter import limiter
from app.models.scan import Scan
