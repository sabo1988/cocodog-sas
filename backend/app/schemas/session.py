import uuid
from datetime import date, datetime
from pydantic import BaseModel


class SessionCreate(BaseModel):
    dog_id: uuid.UUID
    plan_id: uuid.UUID | None = None
    session_type: str = "in_person"
    scheduled_at: datetime
    duration_minutes: int | None = None
    notes: str | None = None
    observations: str | None = None
    homework_given: str | None = None
    next_session_date: date | None = None


class SessionUpdate(BaseModel):
    plan_id: uuid.UUID | None = None
    session_type: str | None = None
    scheduled_at: datetime | None = None
    duration_minutes: int | None = None
    notes: str | None = None
    observations: str | None = None
    homework_given: str | None = None
    next_session_date: date | None = None


class SessionResponse(BaseModel):
    id: str
    dog_id: str
    plan_id: str | None
    session_type: str
    scheduled_at: datetime
    duration_minutes: int | None
    notes: str | None
    observations: str | None
    homework_given: str | None
    next_session_date: date | None
    created_at: datetime
    updated_at: datetime
    dog_name: str | None = None
    plan_title: str | None = None

    model_config = {"from_attributes": True}


class SessionListResponse(BaseModel):
    items: list[SessionResponse]
    total: int
