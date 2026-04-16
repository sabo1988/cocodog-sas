import uuid
from datetime import datetime
from pydantic import BaseModel, Field


class TrainingStepCreate(BaseModel):
    plan_id: uuid.UUID
    title: str = Field(min_length=1, max_length=200)
    instructions: str | None = None
    homework: str | None = None
    duration_minutes: int | None = None
    repetitions: int | None = None
    status: str = "pending"
    order: int = 0
    visible_to_client: bool = True


class TrainingStepUpdate(BaseModel):
    title: str | None = Field(None, min_length=1, max_length=200)
    instructions: str | None = None
    homework: str | None = None
    duration_minutes: int | None = None
    repetitions: int | None = None
    status: str | None = None
    order: int | None = None
    visible_to_client: bool | None = None


class TrainingStepResponse(BaseModel):
    id: str
    plan_id: str
    title: str
    instructions: str | None
    homework: str | None
    duration_minutes: int | None
    repetitions: int | None
    status: str
    order: int
    visible_to_client: bool
    completed_at: datetime | None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class StepReorderRequest(BaseModel):
    step_ids: list[uuid.UUID]
