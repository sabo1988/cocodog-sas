import uuid
from datetime import datetime
from pydantic import BaseModel, Field


class ClientCreate(BaseModel):
    user_id: uuid.UUID | None = None
    address: str | None = None
    emergency_contact: str | None = None
    emergency_phone: str | None = None
    notes: str | None = None
    # For creating client with user in one step
    email: str | None = None
    password: str | None = Field(None, min_length=8, max_length=128)
    first_name: str | None = None
    last_name: str | None = None
    phone: str | None = None


class ClientUpdate(BaseModel):
    address: str | None = None
    emergency_contact: str | None = None
    emergency_phone: str | None = None
    notes: str | None = None


class ClientResponse(BaseModel):
    id: str
    user_id: str
    address: str | None
    emergency_contact: str | None
    emergency_phone: str | None
    notes: str | None
    created_at: datetime
    updated_at: datetime
    # Joined user fields
    email: str | None = None
    first_name: str | None = None
    last_name: str | None = None
    phone: str | None = None

    model_config = {"from_attributes": True}


class ClientListResponse(BaseModel):
    items: list[ClientResponse]
    total: int
