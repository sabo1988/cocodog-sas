import uuid
from datetime import datetime
from pydantic import BaseModel, Field


class TrainingPlanCreate(BaseModel):
    case_id: uuid.UUID
    title: str = Field(min_length=1, max_length=200)
    objective: str | None = None
    methodology: str | None = None
    frequency: str | None = None
    success_criteria: str | None = None
    status: str = "draft"
    visible_to_client: bool = False


class TrainingPlanUpdate(BaseModel):
    title: str | None = Field(None, min_length=1, max_length=200)
    objective: str | None = None
    methodology: str | None = None
    frequency: str | None = None
    success_criteria: str | None = None
    status: str | None = None
    visible_to_client: bool | None = None


class TrainingPlanResponse(BaseModel):
    id: str
    case_id: str
    title: str
    objective: str | None
    methodology: str | None
    frequency: str | None
    success_criteria: str | None
    progress_pct: int
    status: str
    visible_to_client: bool
    created_at: datetime
    updated_at: datetime
    dog_name: str | None = None
    case_title: str | None = None

    model_config = {"from_attributes": True}


class TrainingPlanListResponse(BaseModel):
    items: list[TrainingPlanResponse]
    total: int
