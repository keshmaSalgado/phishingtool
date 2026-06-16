from datetime import datetime
from typing import TYPE_CHECKING
from uuid import UUID, uuid4

from sqlalchemy import (
    JSON,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    String,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base

if TYPE_CHECKING:
    from app.models.threat_intelligence import ThreatIntelligenceResult
    from app.models.user import User


class Scan(Base):
    __tablename__ = "scans"
    __table_args__ = (
        CheckConstraint("risk_score >= 0 AND risk_score <= 100", name="ck_scans_risk_score"),
        Index("ix_scans_user_created", "user_id", "created_at"),
    )

