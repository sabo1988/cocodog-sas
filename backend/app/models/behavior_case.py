import enum
import uuid
from datetime import datetime

from sqlalchemy import DateTime, Enum, ForeignKey, String, Text, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class CaseCategory(str, enum.Enum):
    REACTIVITY = "reactivity"
    LEASH_PULLING = "leash_pulling"
    SEPARATION_ANXIETY = "separation_anxiety"
    AGGRESSION = "aggression"
    FEARFULNESS = "fearfulness"
    OTHER = "other"


class CaseSeverity(str, enum.Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class CaseStatus(str, enum.Enum):
    NEW = "new"
    ASSESSMENT = "assessment"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"


class BehaviorCase(Base):
    __tablename__ = "behavior_cases"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    dog_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("dogs.id", ondelete="CASCADE"), index=True
    )
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    category: Mapped[CaseCategory] = mapped_column(
        Enum(CaseCategory), nullable=False, default=CaseCategory.OTHER
    )
    severity: Mapped[CaseSeverity] = mapped_column(
        Enum(CaseSeverity), nullable=False, default=CaseSeverity.MEDIUM
    )
    status: Mapped[CaseStatus] = mapped_column(
        Enum(CaseStatus), nullable=False, default=CaseStatus.NEW
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    dog: Mapped["Dog"] = relationship("Dog", back_populates="behavior_cases")
    training_plans: Mapped[list["TrainingPlan"]] = relationship(
        "TrainingPlan", back_populates="behavior_case", cascade="all, delete-orphan"
    )
