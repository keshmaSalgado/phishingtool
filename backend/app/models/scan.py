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

    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    original_url: Mapped[str] = mapped_column(String(2048))
    normalized_url: Mapped[str] = mapped_column(String(2048))
    prediction: Mapped[str] = mapped_column(String(16), index=True)
    risk_score: Mapped[int] = mapped_column(Integer)
    confidence: Mapped[float] = mapped_column()
    confidence_kind: Mapped[str] = mapped_column(String(24), default="heuristic")
    model_prediction: Mapped[str | None] = mapped_column(String(16), nullable=True)
    model_influences: Mapped[list[str]] = mapped_column(JSON, default=list)
    explanation: Mapped[str] = mapped_column(String(500))
    extracted_features: Mapped[dict[str, int | float]] = mapped_column(JSON)
    detected_indicators: Mapped[list[str]] = mapped_column(JSON)
    scan_status: Mapped[str] = mapped_column(String(24), default="completed")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    user: Mapped["User"] = relationship(back_populates="scans")
    threat_results: Mapped[list["ThreatIntelligenceResult"]] = relationship(
        back_populates="scan", cascade="all, delete-orphan"
    )
