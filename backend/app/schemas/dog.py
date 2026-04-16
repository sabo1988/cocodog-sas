import uuid
from datetime import date, datetime
from pydantic import BaseModel, Field


class DogCreate(BaseModel):
    client_id: uuid.UUID
    name: str = Field(min_length=1, max_length=100)
    breed: str | None = None
    date_of_birth: date | None = None
    weight_kg: float | None = None
    sex: str | None = None
    is_neutered: bool = False
    medical_notes: str | None = None
    behavior_notes: str | None = None
    photo_url: str | None = None


class DogUpdate(BaseModel):
    name: str | None = Field(None, min_length=1, max_length=100)
    breed: str | None = None
    date_of_birth: date | None = None
    weight_kg: float | None = None
    sex: str | None = None
    is_neutered: bool | None = None
    medical_notes: str | None = None
    behavior_notes: str | None = None
    photo_url: str | None = None


class DogResponse(BaseModel):
    id: str
    client_id: str
    name: str
    breed: str | None
    date_of_birth: date | None
    weight_kg: float | None
    sex: str | None
    is_neutered: bool
    medical_notes: str | None
    behavior_notes: str | None
    photo_url: str | None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class DogListResponse(BaseModel):
    items: list[DogResponse]
    total: int
