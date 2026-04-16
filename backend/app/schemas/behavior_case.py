import uuid
from datetime import datetime
from pydantic import BaseModel, Field


class BehaviorCaseCreate(BaseModel):
    dog_id: uuid.UUID
    title: str = Field(min_length=1, max_length=200)
    description: str | None = None
    category: str = "other"
    severity: str = "medium"
    status: str = "new"


class BehaviorCaseUpdate(BaseModel):
    title: str | None = Field(None, min_length=1, max_length=200)
    description: str | None = None
    category: str | None = None
    severity: str | None = None
    status: str | None = None


class BehaviorCaseResponse(BaseModel):
    id: str
    dog_id: str
    title: str
    description: str | None
    category: str
    severity: str
    status: str
    created_at: datetime
    updated_at: datetime
    dog_name: str | None = None

    model_config = {"from_attributes": True}


class BehaviorCaseListResponse(BaseModel):
    items: list[BehaviorCaseResponse]
    total: int
