import uuid
from datetime import datetime
from pydantic import BaseModel, Field


class CommentCreate(BaseModel):
    entity_type: str
    entity_id: uuid.UUID
    content: str = Field(min_length=1, max_length=5000)


class CommentResponse(BaseModel):
    id: str
    entity_type: str
    entity_id: str
    user_id: str
    content: str
    created_at: datetime
    updated_at: datetime
    user_name: str | None = None

    model_config = {"from_attributes": True}
